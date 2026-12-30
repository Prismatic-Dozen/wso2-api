const fs = require('node:fs');
const path = require('node:path');
const soap = require('soap');
const { balanceSoapService } = require('./services/balance.soap');
const { createAccountSoapService } = require('./services/account.soap');

const BALANCE_WSDL_PATH = path.join(__dirname, 'wsdl', 'balanceInquire.wsdl');
const CREATE_ACCOUNT_WSDL_PATH = path.join(__dirname, 'wsdl', 'createAccount.wsdl');

const mountSoapService = (app, routePath = '/soap/v1/balance-inquire') => {
  const wsdlXml = fs.readFileSync(BALANCE_WSDL_PATH, 'utf8');
  return soap.listen(app, routePath, balanceSoapService, wsdlXml);
};

const mountCreateAccountSoapService = (app, routePath = '/soap/v1/create-account') => {
  const wsdlXml = fs.readFileSync(CREATE_ACCOUNT_WSDL_PATH, 'utf8');
  return soap.listen(app, routePath, createAccountSoapService, wsdlXml);
};

module.exports = {
  mountSoapService,
  mountCreateAccountSoapService,
  BALANCE_WSDL_PATH,
  CREATE_ACCOUNT_WSDL_PATH,
};
