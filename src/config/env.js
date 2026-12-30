const dotenv = require('dotenv');

dotenv.config();

const parseOrigins = (raw) => {
  if (!raw || raw.trim() === '*') {
    return ['*'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',
  apiVersion: process.env.API_VERSION || 'v1',
  cors: {
    origins: parseOrigins(process.env.CORS_ORIGINS || '*'),
    credentials: process.env.CORS_CREDENTIALS !== 'false',
    maxAge: Number.parseInt(process.env.CORS_MAX_AGE || '86400', 10),
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number.parseInt(process.env.DB_PORT || '5432', 10),
    database: process.env.DB_NAME || 'wso2-api',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'root',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    max: Number.parseInt(process.env.DB_POOL_MAX || '10', 10),
  },
};

module.exports = env;
