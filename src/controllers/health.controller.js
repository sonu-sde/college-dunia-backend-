const db = require('../database/connection');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Health check controller
 * Returns server and database status
 */
const getHealth = asyncHandler(async (req, res) => {
  const healthData = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  };
  
  // Check database connection
  try {
    const dbConnected = await db.testConnection();
    healthData.database = dbConnected ? 'connected' : 'disconnected';
  } catch (error) {
    healthData.database = 'error';
    healthData.databaseError = error.message;
  }
  
  // Return appropriate status based on health
  if (healthData.database === 'connected') {
    return sendSuccess(res, healthData, 'Server is healthy');
  } else {
    return sendError(res, 'Server is degraded', 503, healthData);
  }
});

/**
 * Simple ping endpoint
 */
const ping = (req, res) => {
  return sendSuccess(res, { pong: true }, 'pong');
};

module.exports = {
  getHealth,
  ping,
};
