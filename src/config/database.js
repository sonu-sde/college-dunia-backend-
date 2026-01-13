const config = require('./index');

const databaseConfig = {
  // Connection string takes priority
  connectionString: config.database.url,
  
  // Individual credentials as fallback
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
  
  // SSL configuration
  ssl: config.database.ssl ? { rejectUnauthorized: false } : false,
  
  // Pool configuration
  max: 20,                    // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,   // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return error after 2 seconds if connection not established
};

module.exports = databaseConfig;
