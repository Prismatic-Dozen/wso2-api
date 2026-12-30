const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const env = require('./config/env');
const { checkDatabaseHealth } = require('./config/db');
const { corsMiddleware } = require('./config/cors');
const requestIdMiddleware = require('./middleware/requestId');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const balanceRestRoutes = require('./rest/routes/balance.routes');
const { mountSoapService, mountCreateAccountSoapService } = require('./soap');
const openApiSpec = require('./docs/openapi');

const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(requestIdMiddleware);
  app.use(corsMiddleware);
  app.options('*', corsMiddleware);

  if (env.nodeEnv !== 'test') {
    app.use(morgan('combined'));
  }

  app.use(express.json({ limit: '1mb' }));

  // Root welcome route
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Welcome to the Banking Account & Balance Inquire API',
    });
  });

  // Health & readiness endpoint
  app.get('/health', async (req, res) => {
    const dbUp = await checkDatabaseHealth();
    res.status(dbUp ? 200 : 503).json({
      success: dbUp,
      status: dbUp ? 'UP' : 'DEGRADED',
      database: dbUp ? 'UP' : 'DOWN',
      service: 'balance-inquire-api',
      endpoints: {
        createAccount: `/api/${env.apiVersion}/accounts/create`,
        createAccountSoap: `/soap/${env.apiVersion}/create-account`,
        createAccountWsdl: `/soap/${env.apiVersion}/create-account?wsdl`,
        rest: `/api/${env.apiVersion}/accounts/balance-inquire`,
        soap: `/soap/${env.apiVersion}/balance-inquire`,
        wsdl: `/soap/${env.apiVersion}/balance-inquire?wsdl`,
        docs: '/api-docs',
        openApiJson: '/api-docs.json',
      },
      timestamp: new Date().toISOString(),
    });
  });

  // OpenAPI JSON & Swagger UI
  app.get('/api-docs.json', (_req, res) => {
    res.status(200).json(openApiSpec);
  });
  app.use(
    '/api-docs',
    (_req, res, next) => {
      res.removeHeader('Content-Security-Policy');
      next();
    },
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, { explorer: true }),
  );

  // REST API v1
  app.use(`/api/${env.apiVersion}/accounts`, balanceRestRoutes);

  // SOAP APIs v1 (mounted on a dedicated router so async wsdl.onReady registration
  // stays ahead of notFoundHandler in the Express middleware stack)
  const soapRouter = express.Router();
  app.use(soapRouter);
  mountSoapService(soapRouter, `/soap/${env.apiVersion}/balance-inquire`);
  mountCreateAccountSoapService(soapRouter, `/soap/${env.apiVersion}/create-account`);

  // 404 & global error handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

module.exports = {
  createApp,
};
