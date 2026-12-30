const Joi = require('joi');
const { AppError } = require('../middleware/errorHandler');

const PHONE_REGEX = /^\+?[0-9]{10,15}$/;
const DOB_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const AADHAR_REGEX = /^[0-9]{12}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

const createAccountSchema = Joi.object({
  firstName: Joi.string().trim().min(1).max(50).required().messages({
    'string.empty': 'firstName is required',
    'any.required': 'firstName is required',
  }),
  lastName: Joi.string().trim().min(1).max(50).required().messages({
    'string.empty': 'lastName is required',
    'any.required': 'lastName is required',
  }),
  email: Joi.string().trim().lowercase().email().max(120).required().messages({
    'string.email': 'email must be a valid email address',
    'any.required': 'email is required',
  }),
  phoneNumber: Joi.string().trim().pattern(PHONE_REGEX).required().messages({
    'string.pattern.base': 'phoneNumber must be 10 to 15 digits (optional leading +)',
    'any.required': 'phoneNumber is required',
  }),
  dob: Joi.string().trim().pattern(DOB_REGEX).required().messages({
    'string.pattern.base': 'dob must be in YYYY-MM-DD format',
    'any.required': 'dob is required',
  }),
  gender: Joi.string()
    .trim()
    .uppercase()
    .valid('MALE', 'FEMALE', 'OTHER')
    .required()
    .messages({
      'any.only': 'gender must be one of MALE, FEMALE, or OTHER',
      'any.required': 'gender is required',
    }),
  address: Joi.string().trim().min(5).max(255).required().messages({
    'string.empty': 'address is required',
    'string.min': 'address must be at least 5 characters',
    'any.required': 'address is required',
  }),
  pan: Joi.string().trim().uppercase().pattern(PAN_REGEX).required().messages({
    'string.pattern.base': 'pan must be a valid 10-character PAN (e.g., ABCDE1234F)',
    'any.required': 'pan is required',
  }),
  aadharNo: Joi.string().trim().pattern(AADHAR_REGEX).required().messages({
    'string.pattern.base': 'aadharNo must be a 12-digit Aadhar number',
    'any.required': 'aadharNo is required',
  }),
  branchName: Joi.string().trim().min(2).max(100).optional(),
  ifscCode: Joi.string().trim().uppercase().pattern(IFSC_REGEX).optional().messages({
    'string.pattern.base': 'ifscCode must be a valid 11-character IFSC code',
  }),
  currency: Joi.string().trim().uppercase().length(3).optional(),
  initialDeposit: Joi.number().min(0).precision(2).optional(),
});

const validateCreateAccountPayload = (rawPayload) => {
  if (!rawPayload || typeof rawPayload !== 'object') {
    throw new AppError('Request payload must be a valid object', 400, 'INVALID_PAYLOAD');
  }

  const normalized = {
    ...rawPayload,
    aadharNo:
      rawPayload.aadharNo != null
        ? String(rawPayload.aadharNo)
        : rawPayload.aadhaarNo != null
          ? String(rawPayload.aadhaarNo)
          : undefined,
    ifscCode:
      rawPayload.ifscCode != null
        ? String(rawPayload.ifscCode)
        : rawPayload.ifciCode != null
          ? String(rawPayload.ifciCode)
          : undefined,
  };

  const { value, error } = createAccountSchema.validate(normalized, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const details = error.details.map((detail) => ({
      field: detail.path.join('.'),
      message: detail.message,
    }));
    throw new AppError('Validation failed for createAccount payload', 400, 'VALIDATION_ERROR', details);
  }

  return value;
};

module.exports = {
  validateCreateAccountPayload,
  createAccountSchema,
};
