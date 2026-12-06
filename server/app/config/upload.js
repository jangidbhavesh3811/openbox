const multer = require('multer');

const MAX_MB = Number(process.env.MAX_FILE_SIZE_MB) || 10;

// memoryStorage keeps the uploaded file in RAM as a Buffer, so we can save it straight into PostgreSQL.
// The size limit protects the server and your free NeonDB storage.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024, files: 1 },
});

module.exports = { upload, MAX_MB };
