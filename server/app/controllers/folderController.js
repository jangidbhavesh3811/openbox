const Folder = require('../models/folderModel');
const { parseId, readOptionalId } = require('../validators/fileValidator');
const { validateFolderName } = require('../validators/folderValidator');

const DUPLICATE_MESSAGE = 'A folder with this name already exists in that location';

// POST /api/folders   body: { "folderName": "Notes", "parentFolderId": 2 }   (parentFolderId optional)
const createFolder = async (req, res, next) => {
  try {
    const body = req.body || {};
    const error = validateFolderName(body.folderName);
    if (error) return res.status(400).json({ message: error });

    const parent = readOptionalId(body.parentFolderId);
    if (!parent.ok) return res.status(400).json({ message: 'Invalid parentFolderId' });
    if (parent.value && !(await Folder.findById(parent.value, req.user.user_id))) {
      return res.status(404).json({ message: 'Parent folder not found' });
    }

    const folder = await Folder.create({ userId: req.user.user_id, parentId: parent.value, name: body.folderName.trim() });
    res.status(201).json({ folder });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: DUPLICATE_MESSAGE });
    next(err);
  }
};

// GET /api/folders?parentId=   (no parentId = folders at the root level)
const listFolders = async (req, res, next) => {
  try {
    const parent = readOptionalId(req.query.parentId);
    if (!parent.ok) return res.status(400).json({ message: 'Invalid parentId' });
    const folders = await Folder.listChildren(req.user.user_id, parent.value);
    res.json({ folders });
  } catch (err) {
    next(err);
  }
};

// GET /api/folders/:id   (the folder plus its breadcrumb path)
const getFolder = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid folder id' });
    const folder = await Folder.findById(id, req.user.user_id);
    if (!folder) return res.status(404).json({ message: 'Folder not found' });
    const path = await Folder.getPath(id, req.user.user_id);
    res.json({ folder, path });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/folders/:id   body: { "folderName": "New name" }
const renameFolder = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid folder id' });
    const error = validateFolderName((req.body || {}).folderName);
    if (error) return res.status(400).json({ message: error });

    const folder = await Folder.rename(id, req.user.user_id, req.body.folderName.trim());
    if (!folder) return res.status(404).json({ message: 'Folder not found' });
    res.json({ folder });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: DUPLICATE_MESSAGE });
    next(err);
  }
};

// PATCH /api/folders/:id/move   body: { "parentFolderId": 5 }   (null = move to the root level)
const moveFolder = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid folder id' });

    const body = req.body || {};
    if (!('parentFolderId' in body)) {
      return res.status(400).json({ message: 'parentFolderId is required (use null for the root level)' });
    }
    const parent = readOptionalId(body.parentFolderId);
    if (!parent.ok) return res.status(400).json({ message: 'Invalid parentFolderId' });

    const userId = req.user.user_id;
    if (!(await Folder.findById(id, userId))) return res.status(404).json({ message: 'Folder not found' });

    if (parent.value) {
      if (!(await Folder.findById(parent.value, userId))) {
        return res.status(404).json({ message: 'Destination folder not found' });
      }
      if (await Folder.isSelfOrDescendant(id, userId, parent.value)) {
        return res.status(400).json({ message: 'A folder cannot be moved into itself or one of its own subfolders' });
      }
    }

    const folder = await Folder.move(id, userId, parent.value);
    res.json({ folder });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: DUPLICATE_MESSAGE });
    next(err);
  }
};

// DELETE /api/folders/:id   (also deletes everything inside it)
const deleteFolder = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid folder id' });
    const done = await Folder.remove(id, req.user.user_id);
    if (!done) return res.status(404).json({ message: 'Folder not found' });
    res.json({ message: 'Folder deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createFolder, listFolders, getFolder, renameFolder, moveFolder, deleteFolder };
