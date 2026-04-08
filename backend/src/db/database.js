import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import chalk from 'chalk';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'medical_devices',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'admin123',
  min: parseInt(process.env.DB_POOL_MIN || '2'),
  max: parseInt(process.env.DB_POOL_MAX || '10'),
  idleTimeoutMillis: 30000,
});

pool.on('error', (err, client) => {
  console.error(chalk.red('Unexpected error on idle client'), err);
  process.exit(-1);
});

pool.on('connect', () => {
  // Connection log will just happen under the hood, but uncomment for debug:
  // console.log(chalk.gray('Connected to PostgreSQL'));
});

/**
 * Execute a query on the PostgreSQL connection pool.
 * @param {string} text - SQL query string
 * @param {Array} params - Query parameters
 * @returns {Promise<import('pg').QueryResult>}
 */
export const query = (text, params) => pool.query(text, params);

export default pool;
