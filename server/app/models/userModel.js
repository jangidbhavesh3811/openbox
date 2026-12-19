const pool = require('../config/db');

// Only findByEmail returns password_hash (needed to check a login). Never send it to the client.
const findByEmail = async (email) => {
  const { rows } = await pool.query(
    'SELECT user_id, name, email, password_hash, created_at FROM users WHERE email = $1',
    [email]
  );
  return rows[0] || null;
};

const findById = async (userId) => {
  const { rows } = await pool.query(
    'SELECT user_id, name, email, created_at FROM users WHERE user_id = $1',
    [userId]
  );
  return rows[0] || null;
};

// Used by the login check: also returns the password hash (never send it to the client)
const findAuthById = async (userId) => {
  const { rows } = await pool.query(
    'SELECT user_id, name, email, password_hash, created_at FROM users WHERE user_id = $1',
    [userId]
  );
  return rows[0] || null;
};

const updatePassword = async (userId, passwordHash) => {
  await pool.query('UPDATE users SET password_hash = $2 WHERE user_id = $1', [userId, passwordHash]);
};

const create = async ({ name, email, passwordHash }) => {
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING user_id, name, email, created_at`,
    [name, email, passwordHash]
  );
  return rows[0];
};

module.exports = { findByEmail, findById, findAuthById, updatePassword, create };
