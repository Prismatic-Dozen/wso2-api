const env = require('../config/env');

const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Banking Account & Balance Inquire API',
    version: '1.0.0',
    description:
      'Production-ready REST APIs for HDFC Bank account creation and account balance inquiry. ' +
      `A SOAP 1.1 endpoint for balanceInquire is also available at /soap/${env.apiVersion}/balance-inquire?wsdl.`,
  },
  servers: [
    {
      url: `http://localhost:${env.port}`,
      description: 'Local development server',
    },
  ],
  tags: [
    { name: 'System', description: 'Health and readiness checks' },
    { name: 'Accounts', description: 'Account creation and balance inquiry operations' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Service & database health check',
        operationId: 'getHealth',
        responses: {
          200: {
            description: 'Service and PostgreSQL database are UP',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    status: { type: 'string', example: 'UP' },
                    database: { type: 'string', example: 'UP' },
                    service: { type: 'string', example: 'balance-inquire-api' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
          503: {
            description: 'Service degraded (database unreachable)',
          },
        },
      },
    },
    [`/api/${env.apiVersion}/accounts/create`]: {
      post: {
        tags: ['Accounts'],
        summary: 'Create a new HDFC Bank account',
        description:
          'Validates customer KYC details, binds the account to HDFC Bank (IFSC, branch, and generated account number), and persists it in PostgreSQL.',
        operationId: 'createAccount',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateAccountRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'HDFC Bank account created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/CreateAccountResponse' },
              },
            },
          },
          400: {
            description: 'Validation error in request payload',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          409: {
            description: 'Duplicate KYC field (email, PAN, or Aadhar already registered)',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    [`/api/${env.apiVersion}/accounts/balance-inquire`]: {
      post: {
        tags: ['Accounts'],
        summary: 'Inquire account balance',
        description: 'Validates account and branch details and returns the masked account number and available balance.',
        operationId: 'balanceInquire',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BalanceInquireRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Balance inquiry successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BalanceInquireResponse' },
              },
            },
          },
          400: {
            description: 'Validation error in request payload',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          404: {
            description: 'Account not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          422: {
            description: 'IFSC code mismatch for the registered account',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      CreateAccountRequest: {
        type: 'object',
        required: [
          'firstName',
          'lastName',
          'email',
          'phoneNumber',
          'dob',
          'gender',
          'address',
          'pan',
          'aadharNo',
        ],
        properties: {
          firstName: { type: 'string', example: 'Aarav' },
          lastName: { type: 'string', example: 'Mehta' },
          email: { type: 'string', format: 'email', example: 'aarav.mehta@example.com' },
          phoneNumber: { type: 'string', example: '+919876543210' },
          dob: { type: 'string', example: '1995-06-15', description: 'Date of birth (YYYY-MM-DD)' },
          gender: { type: 'string', enum: ['MALE', 'FEMALE', 'OTHER'], example: 'MALE' },
          address: { type: 'string', example: '42 MG Road, Bengaluru, Karnataka' },
          pan: { type: 'string', example: 'ABCDE1234F', pattern: '^[A-Z]{5}[0-9]{4}[A-Z]{1}$' },
          aadharNo: { type: 'string', example: '123456789012', pattern: '^[0-9]{12}$' },
          branchName: { type: 'string', example: 'Indiranagar', description: 'Optional HDFC branch override' },
          ifscCode: { type: 'string', example: 'HDFC0000456', description: 'Optional HDFC IFSC override' },
          currency: { type: 'string', example: 'INR', default: 'INR' },
          initialDeposit: { type: 'number', example: 25000, default: 0 },
        },
      },
      CreateAccountResponse: {
        type: 'object',
        properties: {
          accountNo: { type: 'string', example: '501084729104' },
          ifscCode: { type: 'string', example: 'HDFC0000456' },
          bankName: { type: 'string', example: 'HDFC Bank' },
          branchName: { type: 'string', example: 'Indiranagar' },
          accountHolderName: { type: 'string', example: 'Aarav Mehta' },
          firstName: { type: 'string', example: 'Aarav' },
          lastName: { type: 'string', example: 'Mehta' },
          email: { type: 'string', example: 'aarav.mehta@example.com' },
          phoneNumber: { type: 'string', example: '+919876543210' },
          dob: { type: 'string', example: '1995-06-15' },
          gender: { type: 'string', example: 'MALE' },
          address: { type: 'string', example: '42 MG Road, Bengaluru, Karnataka' },
          pan: { type: 'string', example: 'ABCDE1234F' },
          aadharNo: { type: 'string', example: '123456789012' },
          currency: { type: 'string', example: 'INR' },
          availableBalance: { type: 'number', example: 25000 },
          status: { type: 'string', example: 'SUCCESS' },
        },
      },
      BalanceInquireRequest: {
        type: 'object',
        required: ['accountNo', 'ifscCode', 'bankName', 'accountHolderName', 'branchName'],
        properties: {
          accountNo: { type: 'string', example: '123456789012' },
          ifscCode: { type: 'string', example: 'SBIN0001234' },
          bankName: { type: 'string', example: 'State Bank of India' },
          accountHolderName: { type: 'string', example: 'Rahul Sharma' },
          branchName: { type: 'string', example: 'MG Road' },
        },
      },
      BalanceInquireResponse: {
        type: 'object',
        properties: {
          accountNumber: { type: 'string', example: 'XXXX9012' },
          currency: { type: 'string', example: 'INR' },
          availableBalance: { type: 'number', example: 125430.5 },
          status: { type: 'string', example: 'SUCCESS' },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              code: { type: 'string', example: 'VALIDATION_ERROR' },
              message: { type: 'string', example: 'Validation failed' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
          requestId: { type: 'string' },
          timestamp: { type: 'string', format: 'date-time' },
        },
      },
    },
  },
};

module.exports = openApiSpec;
