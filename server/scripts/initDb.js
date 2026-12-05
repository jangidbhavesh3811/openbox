// Usage: npm run db:init   (WARNING: drops and recreates all OpenBox tables)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../app/config/db');

(async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('OpenBox schema created successfully.');
  } catch (err) {
    console.error('Schema creation failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
