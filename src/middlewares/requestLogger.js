const morgan = require('morgan');
const logger = require('../config/logger');
const config = require('../config');

// Custom Morgan token for response time in a cleaner format
morgan.token('response-time-ms', (req, res) => {
  const time = morgan['response-time'](req, res);
  return time ? `${parseFloat(time).toFixed(2)}ms` : '-';
});

// Development format - more detailed
const developmentFormat = ':method :url :status :response-time-ms - :res[content-length]';

// Production format - JSON-like for log aggregation
const productionFormat = JSON.stringify({
  method: ':method',
  url: ':url',
  status: ':status',
  responseTime: ':response-time-ms',
  contentLength: ':res[content-length]',
  userAgent: ':user-agent',
  ip: ':remote-addr',
});

/**
 * Request logging middleware
 * Uses Morgan for HTTP request logging integrated with Winston
 */
const requestLogger = morgan(
  config.isProduction() ? productionFormat : developmentFormat,
  {
    stream: logger.stream,
    skip: (req, res) => {
      // Skip health check logs in production to reduce noise
      if (config.isProduction() && req.url === '/api/health') {
        return true;
      }
      return false;
    },
  }
);

module.exports = requestLogger;
