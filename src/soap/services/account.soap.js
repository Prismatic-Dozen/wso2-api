const { createHdfcAccount } = require('../../services/account.service');
const { createSoapFault } = require('./soapFault');

const createAccountSoapService = {
  CreateAccountService: {
    CreateAccountPort: {
      createAccount: async (args) => {
        try {
          return await createHdfcAccount(args);
        } catch (err) {
          throw createSoapFault(err);
        }
      },
    },
  },
};

module.exports = {
  createAccountSoapService,
};
