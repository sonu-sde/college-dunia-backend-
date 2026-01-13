const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const config = require('./config');
const logger = require('./config/logger');
const db = require('./database/connection');
const routes = require('./routes');
const requestLogger = require('./middlewares/requestLogger');
const { errorConverter, errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

// Initialize Express app
const app = express();

/**
 * Security Middlewares
 */

// Set security HTTP headers
app.use(helmet());

// Enable CORS
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

/**
 * Body Parsing Middlewares
 */

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Request Logging
 */
app.use(requestLogger);

/**
 * API Routes
 */
app.use('/api', routes);

/**
 * Root endpoint
 */
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Bitrix API',
    version: '1.0.0',
    documentation: '/api/docs',
  });
});

/**
 * Error Handling
 */

// Handle 404 - Route not found
app.use(notFoundHandler);

// Convert errors to ApiError if needed
app.use(errorConverter);

// Global error handler
app.use(errorHandler);

/**
 * Start Server
 */
const startServer = async () => {
  // Test database connection
  logger.info('Testing database connection...');
  await db.testConnection();
  
  // Start Express server
  app.listen(config.port, () => {
    logger.info(`Server running in ${config.env} mode on port ${config.port}`);
    logger.info(`Health check: http://localhost:${config.port}/api/health`);
  });
};

startServer();

module.exports = app;
