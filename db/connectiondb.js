const mysql = require('mysql2');
const config = require('../config');
const logger = require('../utils/logger');

const db = mysql.createPool({
  host: config.db.host,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

db.getConnection((err, connection) => {
  if (err) {
    logger.error('Database connection failed:', err.message);
    return;
  }
  logger.info('Successfully connected to MySQL database');
  connection.release();
});

module.exports = db.promise();
