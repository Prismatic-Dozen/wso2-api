process.env.NODE_ENV = 'test';
process.env.NO_PROXY = '127.0.0.1,localhost';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const soap = require('soap');
const { createApp } = require('../src/app');
const { initDatabase, closeDatabase, prisma } = require('../src/config/db');

let server;
let baseUrl;

const validPayload = {
  accountNo: '123456789012',
  ifscCode: 'SBIN0001234',
  bankName: 'State Bank of India',
  accountHolderName: 'Rahul Sharma',
  branchName: 'MG Road',
};

describe('Balance Inquire APIs (REST & SOAP)', () => {
  before(async () => {
    await initDatabase();
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  const createdAccountNos = [];

  after(async () => {
    if (createdAccountNos.length > 0) {
      await prisma.account.deleteMany({ where: { accountNo: { in: createdAccountNos } } });
    }
    await new Promise((resolve) => server.close(resolve));
    await closeDatabase();
  });

  it('GET / returns simple welcome message without exposing endpoints', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, {
      success: true,
      message: 'Welcome to the Banking Account & Balance Inquire API',
    });
  });

  it('GET /health returns service status and endpoints', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.status, 'UP');
    assert.equal(body.endpoints.rest, '/api/v1/accounts/balance-inquire');
    assert.equal(body.endpoints.soap, '/soap/v1/balance-inquire');
  });

  it('OPTIONS preflight returns CORS headers including SOAPAction', async () => {
    const res = await fetch(`${baseUrl}/api/v1/accounts/balance-inquire`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'Content-Type, SOAPAction',
      },
    });
    assert.equal(res.status, 204);
    assert.ok(res.headers.get('access-control-allow-origin'));
    const allowHeaders = res.headers.get('access-control-allow-headers') || '';
    assert.match(allowHeaders, /SOAPAction/i);
  });

  it('REST POST /api/v1/accounts/balance-inquire returns balance for valid payload', async () => {
    const res = await fetch(`${baseUrl}/api/v1/accounts/balance-inquire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });

    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-request-id'));
    const body = await res.json();
    assert.deepEqual(body, {
      accountNumber: 'XXXX9012',
      currency: 'INR',
      availableBalance: 125430.5,
      status: 'SUCCESS',
    });
  });

  it('REST POST /api/v1/accounts/balance-inquire returns 400 on invalid payload', async () => {
    const res = await fetch(`${baseUrl}/api/v1/accounts/balance-inquire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accountNo: '123', ifscCode: 'BAD' }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(Array.isArray(body.error.details));
    assert.ok(body.error.details.length >= 2);
  });

  it('REST POST /api/v1/accounts/balance-inquire returns 422 on IFSC mismatch', async () => {
    const res = await fetch(`${baseUrl}/api/v1/accounts/balance-inquire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validPayload, ifscCode: 'HDFC0000456' }),
    });

    assert.equal(res.status, 422);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'IFSC_MISMATCH');
  });

  it('REST POST /api/v1/accounts/balance-inquire returns 404 for unknown account', async () => {
    const res = await fetch(`${baseUrl}/api/v1/accounts/balance-inquire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...validPayload, accountNo: '555555555555' }),
    });

    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'ACCOUNT_NOT_FOUND');
  });

  it('GET /soap/v1/balance-inquire?wsdl serves valid WSDL', async () => {
    const res = await fetch(`${baseUrl}/soap/v1/balance-inquire?wsdl`);
    assert.equal(res.status, 200);
    const xml = await res.text();
    assert.match(xml, /BalanceInquireService/);
    assert.match(xml, /balanceInquireRequest/);
  });

  it('SOAP balanceInquire returns balance for valid payload', async () => {
    const client = await soap.createClientAsync(`${baseUrl}/soap/v1/balance-inquire?wsdl`, {
      endpoint: `${baseUrl}/soap/v1/balance-inquire`,
    });
    const [result] = await client.balanceInquireAsync(validPayload);

    assert.equal(result.accountNumber, 'XXXX9012');
    assert.equal(result.currency, 'INR');
    assert.equal(Number(result.availableBalance), 125430.5);
    assert.equal(result.status, 'SUCCESS');
  });

  it('SOAP balanceInquire returns SOAP Fault on invalid payload', async () => {
    const client = await soap.createClientAsync(`${baseUrl}/soap/v1/balance-inquire?wsdl`, {
      endpoint: `${baseUrl}/soap/v1/balance-inquire`,
    });

    await assert.rejects(
      () => client.balanceInquireAsync({ accountNo: '123', ifscCode: 'INVALID' }),
      (err) => {
        assert.ok(err.root?.Envelope?.Body?.Fault || err.Fault || err.message);
        return true;
      },
    );
  });

  it('POST /api/v1/accounts/create creates HDFC account and works with balanceInquire', async () => {
    const suffix = String(Date.now()).slice(-4);
    const kycPayload = {
      firstName: 'Aarav',
      lastName: 'Mehta',
      email: `aarav.mehta.${Date.now()}@example.com`,
      phoneNumber: '+919876543210',
      dob: '1995-06-15',
      gender: 'MALE',
      address: '42 MG Road, Bengaluru, Karnataka',
      pan: `TESTP${suffix}F`,
      aadharNo: `99998888${suffix}`,
      initialDeposit: 25000,
    };

    const createRes = await fetch(`${baseUrl}/api/v1/accounts/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(kycPayload),
    });

    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    createdAccountNos.push(created.accountNo);

    assert.match(created.accountNo, /^5010[0-9]{8}$/);
    assert.equal(created.bankName, 'HDFC Bank');
    assert.equal(created.branchName, 'Indiranagar');
    assert.equal(created.ifscCode, 'HDFC0000456');
    assert.equal(created.accountHolderName, 'Aarav Mehta');
    assert.equal(created.availableBalance, 25000);
    assert.equal(created.status, 'SUCCESS');

    // Verify duplicate KYC returns 409
    const dupRes = await fetch(`${baseUrl}/api/v1/accounts/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(kycPayload),
    });
    assert.equal(dupRes.status, 409);
    const dupBody = await dupRes.json();
    assert.equal(dupBody.error.code, 'DUPLICATE_ACCOUNT_KYC');

    // Verify newly created account works with balanceInquire
    const balRes = await fetch(`${baseUrl}/api/v1/accounts/balance-inquire`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accountNo: created.accountNo,
        ifscCode: created.ifscCode,
        bankName: created.bankName,
        accountHolderName: created.accountHolderName,
        branchName: created.branchName,
      }),
    });
    assert.equal(balRes.status, 200);
    const balBody = await balRes.json();
    assert.deepEqual(balBody, {
      accountNumber: `XXXX${created.accountNo.slice(-4)}`,
      currency: 'INR',
      availableBalance: 25000,
      status: 'SUCCESS',
    });
  });

  it('POST /api/v1/accounts/create returns 400 on invalid KYC fields', async () => {
    const res = await fetch(`${baseUrl}/api/v1/accounts/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName: 'Test', pan: 'BADPAN', aadharNo: '123' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  it('GET /api-docs.json and /api-docs/ serve OpenAPI 3.0.3 spec and Swagger UI', async () => {
    const jsonRes = await fetch(`${baseUrl}/api-docs.json`);
    assert.equal(jsonRes.status, 200);
    const spec = await jsonRes.json();
    assert.equal(spec.openapi, '3.0.3');
    assert.ok(spec.paths['/api/v1/accounts/create']);
    assert.ok(spec.paths['/api/v1/accounts/balance-inquire']);

    const uiRes = await fetch(`${baseUrl}/api-docs/`);
    assert.equal(uiRes.status, 200);
    const html = await uiRes.text();
    assert.match(html, /Swagger UI/i);
  });

  it('GET /soap/v1/create-account?wsdl serves valid WSDL and SOAP createAccount creates HDFC account', async () => {
    const wsdlRes = await fetch(`${baseUrl}/soap/v1/create-account?wsdl`);
    assert.equal(wsdlRes.status, 200);
    const wsdlXml = await wsdlRes.text();
    assert.match(wsdlXml, /CreateAccountService/);
    assert.match(wsdlXml, /createAccountRequest/);

    const suffix = String(Date.now()).slice(-4);
    const client = await soap.createClientAsync(`${baseUrl}/soap/v1/create-account?wsdl`, {
      endpoint: `${baseUrl}/soap/v1/create-account`,
    });

    const [result] = await client.createAccountAsync({
      firstName: 'Neha',
      lastName: 'Kapoor',
      email: `neha.kapoor.${Date.now()}@example.com`,
      phoneNumber: '+919876543211',
      dob: '1994-03-22',
      gender: 'FEMALE',
      address: '100 Feet Road, Indiranagar, Bengaluru',
      pan: `SOAPP${suffix}K`,
      aadharNo: `88887777${suffix}`,
      initialDeposit: 15000,
    });

    createdAccountNos.push(result.accountNo);
    assert.match(result.accountNo, /^5010[0-9]{8}$/);
    assert.equal(result.bankName, 'HDFC Bank');
    assert.equal(result.branchName, 'Indiranagar');
    assert.equal(result.ifscCode, 'HDFC0000456');
    assert.equal(Number(result.availableBalance), 15000);
    assert.equal(result.status, 'SUCCESS');
  });

  it('SOAP createAccount returns SOAP Fault on invalid KYC payload', async () => {
    const client = await soap.createClientAsync(`${baseUrl}/soap/v1/create-account?wsdl`, {
      endpoint: `${baseUrl}/soap/v1/create-account`,
    });

    await assert.rejects(
      () => client.createAccountAsync({ firstName: 'Test', pan: 'BADPAN' }),
      (err) => {
        assert.ok(err.root?.Envelope?.Body?.Fault || err.Fault || err.message);
        return true;
      },
    );
  });
});
