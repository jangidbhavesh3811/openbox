const express = require('express');
const pool = require('../config/db');

const router = express.Router();

// Health check: confirms the API and the database are reachable
router.get('/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    next(err);
  }
});

// Iteration 2: router.use('/auth', require('./authRoutes'));
// Iteration 3: router.use('/files', require('./fileRoutes'));
// Iteration 4: router.use('/folders', require('./folderRoutes'));
// Iteration 5: router.use('/shares', require('./shareRoutes'));

module.exports = router;
