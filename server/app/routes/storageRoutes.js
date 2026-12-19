const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { getStorage } = require('../controllers/storageController');

const router = express.Router();

router.get('/', protect, getStorage);

module.exports = router;
