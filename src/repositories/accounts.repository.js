const { prisma } = require('../config/db');
const { AppError } = require('../middleware/errorHandler');

const mapAccountRecord = (account) => ({
  accountNo: account.accountNo,
  ifscCode: account.ifscCode,
  bankName: account.bankName,
  accountHolderName: account.accountHolderName,
  branchName: account.branchName,
  firstName: account.firstName,
  lastName: account.lastName,
  email: account.email,
  phoneNumber: account.phoneNumber,
  dob: account.dob,
  gender: account.gender,
  address: account.address,
  pan: account.pan,
  aadharNo: account.aadharNo,
  currency: account.currency,
  availableBalance: Number(account.availableBalance),
  ledgerBalance: Number(account.ledgerBalance),
  accountStatus: account.accountStatus,
  createdAt: account.createdAt,
});

/**
 * Fetches an account record from PostgreSQL via Prisma ORM by account number.
 */
const findAccountByNo = async (accountNo) => {
  const account = await prisma.account.findUnique({
    where: { accountNo },
  });

  return account ? mapAccountRecord(account) : null;
};

/**
 * Creates a new account record in PostgreSQL via Prisma ORM.
 */
const createAccount = async (accountData) => {
  try {
    const created = await prisma.account.create({
      data: accountData,
    });
    return mapAccountRecord(created);
  } catch (err) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'unique field';
      throw new AppError(
        `An account with this ${target} already exists`,
        409,
        'DUPLICATE_ACCOUNT_KYC',
      );
    }
    throw err;
  }
};

module.exports = {
  findAccountByNo,
  createAccount,
};
