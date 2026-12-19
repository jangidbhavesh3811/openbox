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

router.use('/auth', require('./authRoutes'));
router.use('/files', require('./fileRoutes'));
router.use('/folders', require('./folderRoutes'));
router.use('/shares', require('./shareRoutes'));
router.use('/storage', require('./storageRoutes'));

module.exports = router;
