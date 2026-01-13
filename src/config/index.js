require('dotenv').config();

const config = {
  // Server
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3000,
  
  // Database
  database: {
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: process.env.DB_SSL === 'true',
  },
  
  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
  
  // CORS
  corsOrigin: process.env.CORS_ORIGIN || '*',
  
  // Helper methods
  isDevelopment() {
    return this.env === 'development';
  },
  
  isProduction() {
    return this.env === 'production';
  },
  
  isTest() {
    return this.env === 'test';
  },
};

module.exports = config;
