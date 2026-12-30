const cors = require('cors');
const env = require('../config/env');

/**
 * Production-grade CORS configuration supporting both REST and SOAP clients.
 * Validates request Origin against CORS_ORIGINS allowlist and permits
 * SOAPAction and standard REST headers.
 */
const buildCorsOptions = () => {
  const { origins, credentials, maxAge } = env.cors;
  const allowAll = origins.includes('*');

  return {
    origin: (requestOrigin, callback) => {
      // Allow server-to-server, curl, SOAP clients, or same-origin requests with no Origin header
      if (!requestOrigin) {
        return callback(null, true);
      }

      if (allowAll || origins.includes(requestOrigin)) {
        return callback(null, true);
      }

      const error = new Error(`CORS policy: Origin '${requestOrigin}' is not allowed`);
      error.statusCode = 403;
      error.code = 'CORS_ORIGIN_DENIED';
      return callback(error, false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-Request-Id',
      'SOAPAction',
    ],
    exposedHeaders: ['X-Request-Id'],
    credentials: allowAll ? false : credentials,
    maxAge,
    optionsSuccessStatus: 204,
  };
};

const corsMiddleware = cors(buildCorsOptions());

module.exports = {
  corsMiddleware,
  buildCorsOptions,
};
