const File = require('../models/fileModel');
const { QUOTA_BYTES } = require('../config/storage');

// GET /api/storage   ->  { usedBytes, quotaBytes, fileCount }
const getStorage = async (req, res, next) => {
  try {
    const { used, fileCount } = await File.getUsage(req.user.user_id);
    res.json({ usedBytes: used, quotaBytes: QUOTA_BYTES, fileCount });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStorage };
