const { PrismaClient } = require('../generated/prisma');
const env = require('./env');

const prisma = new PrismaClient({
  log: env.nodeEnv === 'development' ? ['warn', 'error'] : ['error'],
});

const SEED_ACCOUNTS = [
  {
    accountNo: '123456789012',
    ifscCode: 'SBIN0001234',
    bankName: 'State Bank of India',
    accountHolderName: 'Rahul Sharma',
    branchName: 'MG Road',
    currency: 'INR',
    availableBalance: 125430.5,
    ledgerBalance: 125430.5,
    accountStatus: 'ACTIVE',
  },
  {
    accountNo: '987654321098',
    ifscCode: 'HDFC0000456',
    bankName: 'HDFC Bank',
    accountHolderName: 'Priya Nair',
    branchName: 'Indiranagar',
    currency: 'INR',
    availableBalance: 482900.75,
    ledgerBalance: 485000.75,
    accountStatus: 'ACTIVE',
  },
];

const initDatabase = async () => {
  await prisma.$connect();

  for (const account of SEED_ACCOUNTS) {
    await prisma.account.upsert({
      where: { accountNo: account.accountNo },
      update: {},
      create: account,
    });
  }
};

const checkDatabaseHealth = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
};

const closeDatabase = async () => {
  await prisma.$disconnect();
};

module.exports = {
  prisma,
  initDatabase,
  checkDatabaseHealth,
  closeDatabase,
};
