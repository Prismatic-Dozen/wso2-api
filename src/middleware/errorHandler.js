const env = require('../config/env');

class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `Cannot ${req.method} ${req.originalUrl}`,
    },
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || err.status || 500;
  const code = err.code || (statusCode === 400 ? 'BAD_REQUEST' : 'INTERNAL_ERROR');

  const response = {
    success: false,
    error: {
      code,
      message: err.message || 'An unexpected error occurred',
    },
    requestId: req.requestId,
    timestamp: new Date().toISOString(),
  };

  if (err.details) {
    response.error.details = err.details;
  }

  if (env.nodeEnv === 'development' && err.stack && statusCode >= 500) {
    response.error.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
