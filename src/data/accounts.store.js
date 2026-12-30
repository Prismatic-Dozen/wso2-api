/**
 * Seeded sample accounts for predictable testing.
 * Any valid account not in this map receives a deterministic simulated balance.
 */
const SEEDED_ACCOUNTS = new Map([
  [
    '123456789012',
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
  ],
  [
    '987654321098',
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
  ],
]);

module.exports = {
  SEEDED_ACCOUNTS,
};
