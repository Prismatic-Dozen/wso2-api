const crypto = require('node:crypto');
const { createAccount, findAccountByNo } = require('../repositories/accounts.repository');
const { validateCreateAccountPayload } = require('../validators/account.validator');

const HDFC_DEFAULTS = {
  bankName: 'HDFC Bank',
  branchName: 'Indiranagar',
  ifscCode: 'HDFC0000456',
  currency: 'INR',
};

const generateUniqueHdfcAccountNo = async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const randomSuffix = String(crypto.randomInt(10000000, 99999999));
    const candidate = `5010${randomSuffix}`;
    const existing = await findAccountByNo(candidate);
    if (!existing) {
      return candidate;
    }
  }
  return `5010${Date.now().toString().slice(-8)}`;
};

/**
 * Creates a new customer bank account bound to HDFC Bank.
*/
const createHdfcAccount = async (rawPayload) => {
  const payload = validateCreateAccountPayload(rawPayload);
  const accountNo = await generateUniqueHdfcAccountNo();
  const initialDeposit = payload.initialDeposit ?? 0;

  const created = await createAccount({
    accountNo,
    bankName: HDFC_DEFAULTS.bankName,
    branchName: payload.branchName || HDFC_DEFAULTS.branchName,
    ifscCode: payload.ifscCode || HDFC_DEFAULTS.ifscCode,
    accountHolderName: `${payload.firstName} ${payload.lastName}`,
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    phoneNumber: payload.phoneNumber,
    dob: payload.dob,
    gender: payload.gender,
    address: payload.address,
    pan: payload.pan,
    aadharNo: payload.aadharNo,
    currency: payload.currency || HDFC_DEFAULTS.currency,
    availableBalance: initialDeposit,
    ledgerBalance: initialDeposit,
    accountStatus: 'ACTIVE',
  });

  return {
    accountNo: created.accountNo,
    ifscCode: created.ifscCode,
    bankName: created.bankName,
    branchName: created.branchName,
    accountHolderName: created.accountHolderName,
    firstName: created.firstName,
    lastName: created.lastName,
    email: created.email,
    phoneNumber: created.phoneNumber,
    dob: created.dob,
    gender: created.gender,
    address: created.address,
    pan: created.pan,
    aadharNo: created.aadharNo,
    currency: created.currency,
    availableBalance: created.availableBalance,
    status: 'SUCCESS',
  };
};

module.exports = {
  createHdfcAccount,
};
