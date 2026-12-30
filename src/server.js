const http = require('node:http');
const env = require('./config/env');
const { initDatabase, closeDatabase } = require('./config/db');
const { createApp } = require('./app');

let server;

const startServer = async () => {
  await initDatabase();
  console.log(`Connected to PostgreSQL database '${env.db.database}' on ${env.db.host}:${env.db.port}`);

  const app = createApp();
  server = http.createServer(app);

  server.listen(env.port, env.host, () => {
    console.log(`Server running in ${env.nodeEnv} mode on http://${env.host}:${env.port}`);
    console.log(`Create Account: POST http://localhost:${env.port}/api/${env.apiVersion}/accounts/create`);
    console.log(`Create SOAP:    POST http://localhost:${env.port}/soap/${env.apiVersion}/create-account`);
    console.log(`Create WSDL:    GET  http://localhost:${env.port}/soap/${env.apiVersion}/create-account?wsdl`);
    console.log(`REST endpoint:  POST http://localhost:${env.port}/api/${env.apiVersion}/accounts/balance-inquire`);
    console.log(`SOAP endpoint:  POST http://localhost:${env.port}/soap/${env.apiVersion}/balance-inquire`);
    console.log(`SOAP WSDL:      GET  http://localhost:${env.port}/soap/${env.apiVersion}/balance-inquire?wsdl`);
    console.log(`Swagger UI:     GET  http://localhost:${env.port}/api-docs`);
    console.log(`OpenAPI JSON:   GET  http://localhost:${env.port}/api-docs.json`);
  });
};

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    console.log('HTTP server closed.');
  }
  await closeDatabase();
  console.log('PostgreSQL pool closed.');
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
