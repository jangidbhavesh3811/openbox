const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  shareFile, listSent, listReceived, changePermission, removeShare,
  getReceivedFile, downloadReceivedFile, previewReceivedFile, renameReceivedFile,
} = require('../controllers/shareController');

const router = express.Router();

router.use(protect); // every share route needs a logged-in user

// As the owner
router.post('/', shareFile);
router.get('/sent', listSent);
router.patch('/:shareId', changePermission);
router.delete('/:shareId', removeShare);

// As the recipient
router.get('/received', listReceived);
router.get('/received/:fileId', getReceivedFile);
router.get('/received/:fileId/download', downloadReceivedFile);
router.get('/received/:fileId/preview', previewReceivedFile);
router.patch('/received/:fileId', renameReceivedFile);

module.exports = router;
