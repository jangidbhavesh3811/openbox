const express = require('express');
const { upload } = require('../config/upload');
const { protect } = require('../middleware/authMiddleware');
const {
  uploadFile, listFiles, getFile, downloadFile, previewFile, renameFile, moveFile, deleteFile,
} = require('../controllers/fileController');

const router = express.Router();

router.use(protect); // every file route needs a logged-in user

router.post('/upload', upload.single('file'), uploadFile);
router.get('/', listFiles);
router.get('/:id', getFile);
router.get('/:id/download', downloadFile);
router.get('/:id/preview', previewFile);
router.patch('/:id', renameFile);
router.patch('/:id/move', moveFile);
router.delete('/:id', deleteFile);

module.exports = router;
