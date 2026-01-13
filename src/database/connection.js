const { Pool } = require('pg');
const databaseConfig = require('../config/database');
const logger = require('../config/logger');

// Create connection pool
const pool = new Pool(databaseConfig);

// Pool event handlers
pool.on('connect', () => {
  logger.debug('New client connected to PostgreSQL');
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', { error: err.message });
});

/**
 * Execute a query on the database
 * @param {string} text - SQL query string
 * @param {Array} params - Query parameters
 * @returns {Promise<Object>} Query result
 */
const query = async (text, params) => {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug('Executed query', { text, duration: `${duration}ms`, rows: result.rowCount });
    return result;
  } catch (error) {
    logger.error('Query error', { text, error: error.message });
    throw error;
  }
};

/**
 * Get a client from the pool for transactions
 * @returns {Promise<Object>} Pool client
 */
const getClient = async () => {
  const client = await pool.connect();
  const originalQuery = client.query.bind(client);
  const originalRelease = client.release.bind(client);
  
  // Override query to add logging
  client.query = async (...args) => {
    const start = Date.now();
    try {
      const result = await originalQuery(...args);
      const duration = Date.now() - start;
      logger.debug('Transaction query', { duration: `${duration}ms` });
      return result;
    } catch (error) {
      logger.error('Transaction query error', { error: error.message });
      throw error;
    }
  };
  
  // Override release to prevent accidental multiple releases
  let released = false;
  client.release = () => {
    if (released) {
      logger.warn('Client already released');
      return;
    }
    released = true;
    return originalRelease();
  };
  
  return client;
};

/**
 * Test database connection
 * @returns {Promise<boolean>} Connection status
 */
const testConnection = async () => {
  try {
    const result = await query('SELECT NOW()');
    logger.info('Database connection successful', { timestamp: result.rows[0].now });
    return true;
  } catch (error) {
    logger.error('Database connection failed', { error: error.message });
    return false;
  }
};

/**
 * Close all pool connections
 * @returns {Promise<void>}
 */
const closePool = async () => {
  await pool.end();
  logger.info('Database pool closed');
};

module.exports = {
  query,
  getClient,
  testConnection,
  closePool,
  pool,
};
