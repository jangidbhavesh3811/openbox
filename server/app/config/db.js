const { Pool, types } = require('pg');
types.setTypeParser(20, (value) => parseInt(value, 10)); // return BIGINT (file sizes) as numbers

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
});

pool.on('error', (err) => console.error('Unexpected PostgreSQL error:', err.message));

module.exports = pool;
