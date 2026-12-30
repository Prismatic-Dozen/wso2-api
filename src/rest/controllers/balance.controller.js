const { balanceInquire } = require('../../services/balance.service');

const balanceInquireController = async (req, res, next) => {
  try {
    const result = await balanceInquire(req.body);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  balanceInquireController,
};
