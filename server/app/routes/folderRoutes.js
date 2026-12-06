const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
  createFolder, listFolders, getFolder, renameFolder, moveFolder, deleteFolder,
} = require('../controllers/folderController');

const router = express.Router();

router.use(protect); // every folder route needs a logged-in user

router.post('/', createFolder);
router.get('/', listFolders);
router.get('/:id', getFolder);
router.patch('/:id', renameFolder);
router.patch('/:id/move', moveFolder);
router.delete('/:id', deleteFolder);

module.exports = router;
