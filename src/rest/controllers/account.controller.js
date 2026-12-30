const { createHdfcAccount } = require('../../services/account.service');

const createAccountController = async (req, res, next) => {
  try {
    const result = await createHdfcAccount(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAccountController,
};
