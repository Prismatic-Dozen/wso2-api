const Joi = require('joi');
const { AppError } = require('../middleware/errorHandler');

const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACCOUNT_NO_REGEX = /^[0-9]{9,18}$/;

const balanceInquireSchema = Joi.object({
  accountNo: Joi.string()
    .trim()
    .pattern(ACCOUNT_NO_REGEX)
    .required()
    .messages({
      'string.empty': 'accountNo is required',
      'string.pattern.base': 'accountNo must be 9 to 18 digits',
      'any.required': 'accountNo is required',
    }),
  ifscCode: Joi.string()
    .trim()
    .uppercase()
    .pattern(IFSC_REGEX)
    .required()
    .messages({
      'string.empty': 'ifscCode is required',
      'string.pattern.base':
        'ifscCode must be a valid 11-character IFSC code (e.g., SBIN0001234)',
      'any.required': 'ifscCode is required',
    }),
  bankName: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'bankName is required',
    'string.min': 'bankName must be at least 2 characters',
    'any.required': 'bankName is required',
  }),
  accountHolderName: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'accountHolderName is required',
    'string.min': 'accountHolderName must be at least 2 characters',
    'any.required': 'accountHolderName is required',
  }),
  branchName: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'branchName is required',
    'string.min': 'branchName must be at least 2 characters',
    'any.required': 'branchName is required',
  }),
});

/**
 * Normalizes and validates the balanceInquire payload for both REST and SOAP.
 * Accepts `ifciCode` as an alias for `ifscCode` if provided.
 */
const validateBalanceInquirePayload = (rawPayload) => {
  if (!rawPayload || typeof rawPayload !== 'object') {
    throw new AppError('Request payload must be a valid object', 400, 'INVALID_PAYLOAD');
  }

  const normalizedInput = {
    accountNo: rawPayload.accountNo != null ? String(rawPayload.accountNo) : undefined,
    ifscCode:
      rawPayload.ifscCode != null
        ? String(rawPayload.ifscCode)
        : rawPayload.ifciCode != null
          ? String(rawPayload.ifciCode)
          : undefined,
    bankName: rawPayload.bankName != null ? String(rawPayload.bankName) : undefined,
    accountHolderName:
      rawPayload.accountHolderName != null ? String(rawPayload.accountHolderName) : undefined,
    branchName: rawPayload.branchName != null ? String(rawPayload.branchName) : undefined,
  };

  const { value, error } = balanceInquireSchema.validate(normalizedInput, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const details = error.details.map((detail) => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
    throw new AppError('Validation failed for balanceInquire payload', 400, 'VALIDATION_ERROR', details);
  }

  return value;
};

module.exports = {
  validateBalanceInquirePayload,
  balanceInquireSchema,
};
