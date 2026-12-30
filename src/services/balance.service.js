const { findAccountByNo } = require('../repositories/accounts.repository');
const { validateBalanceInquirePayload } = require('../validators/balance.validator');
const { AppError } = require('../middleware/errorHandler');

const maskAccountNo = (accountNo) => {
  if (accountNo.length <= 4) {
    return accountNo;
  }
  return `XXXX${accountNo.slice(-4)}`;
};

/**
 * Shared business logic for balanceInquire used by both REST and SOAP APIs.
 * Queries PostgreSQL accounts table and validates account details.
 */
const balanceInquire = async (rawPayload) => {
  const payload = validateBalanceInquirePayload(rawPayload);
  const account = await findAccountByNo(payload.accountNo);

  if (!account) {
    throw new AppError(
      `Account '${maskAccountNo(payload.accountNo)}' was not found`,
      404,
      'ACCOUNT_NOT_FOUND',
    );
  }

  if (account.ifscCode !== payload.ifscCode) {
    throw new AppError(
      'IFSC code does not match the registered account branch',
      422,
      'IFSC_MISMATCH',
    );
  }

  return {
    accountNumber: maskAccountNo(account.accountNo),
    currency: account.currency,
    availableBalance: account.availableBalance,
    status: 'SUCCESS',
  };
};

module.exports = {
  balanceInquire,
};
