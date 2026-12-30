const { balanceInquire } = require('../../services/balance.service');
const { createSoapFault } = require('./soapFault');

const balanceSoapService = {
  BalanceInquireService: {
    BalanceInquirePort: {
      balanceInquire: async (args, _cb, _headers, req) => {
        try {
          return await balanceInquire(args, {
            requestId: req?.requestId,
            channel: 'SOAP',
          });
        } catch (err) {
          throw createSoapFault(err);
        }
      },
    },
  },
};

module.exports = {
  balanceSoapService,
};
