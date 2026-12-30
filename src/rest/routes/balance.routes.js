const express = require('express');
const { balanceInquireController } = require('../controllers/balance.controller');
const { createAccountController } = require('../controllers/account.controller');

const router = express.Router();

/**
 * @route   POST /api/v1/accounts/create
 * @desc    Create a new HDFC Bank account with customer KYC details (REST)
 * @access  Public (CORS managed)
 */
router.post('/create', createAccountController);

/**
 * @route   POST /api/v1/accounts/balance-inquire
 * @desc    Inquire account balance (REST)
 * @access  Public (CORS managed)
 */
router.post('/balance-inquire', balanceInquireController);

module.exports = router;
