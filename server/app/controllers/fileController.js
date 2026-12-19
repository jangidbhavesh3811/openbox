const path = require('path');
const File = require('../models/fileModel');
const { QUOTA_BYTES } = require('../config/storage');
const { formatSize } = require('../utils/format');
const { parseId, readOptionalId, cleanFileName, validateFileName } = require('../validators/fileValidator');

const getExtension = (name) => path.extname(name).slice(1).toLowerCase().slice(0, 20) || null;

// POST /api/files/upload   (form-data: file, optional folderId)
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file received. Send it in a form field named "file".' });
    }

    // Browsers send file names in UTF-8, but the upload library reads them as latin1. This converts them back.
    const fileName = cleanFileName(Buffer.from(req.file.originalname, 'latin1').toString('utf8'));
    if (!fileName) return res.status(400).json({ message: 'Invalid file name' });

    const folder = readOptionalId(req.body.folderId);
    if (!folder.ok) return res.status(400).json({ message: 'Invalid folderId' });
    if (folder.value && !(await File.folderBelongsToUser(folder.value, req.user.user_id))) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    const fileId = await File.createFile({
      userId: req.user.user_id,
      folderId: folder.value,
      fileName,
      fileData: req.file.buffer,
      mimeType: req.file.mimetype || 'application/octet-stream',
      fileSize: req.file.size,
      extension: getExtension(fileName),
      quotaBytes: QUOTA_BYTES,
    });

    const file = await File.findFile(fileId, req.user.user_id);
    res.status(201).json({ file });
  } catch (err) {
    if (err.code === 'QUOTA_EXCEEDED') {
      const left = Math.max(QUOTA_BYTES - err.used, 0);
      return res.status(413).json({
        message: `Not enough storage space: ${formatSize(left)} free, this file needs ${formatSize(req.file.size)}.`,
      });
    }
    next(err);
  }
};

// GET /api/files?folderId=   (no folderId = files at the root level)
const listFiles = async (req, res, next) => {
  try {
    const folder = readOptionalId(req.query.folderId);
    if (!folder.ok) return res.status(400).json({ message: 'Invalid folderId' });
    const files = await File.listFiles(req.user.user_id, folder.value);
    res.json({ files });
  } catch (err) {
    next(err);
  }
};

// GET /api/files/:id
const getFile = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid file id' });
    const file = await File.findFile(id, req.user.user_id);
    if (!file) return res.status(404).json({ message: 'File not found' });
    res.json({ file });
  } catch (err) {
    next(err);
  }
};

// GET /api/files/:id/download
const downloadFile = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid file id' });

    const row = await File.getFileContent(id, req.user.user_id);
    if (!row) return res.status(404).json({ message: 'File not found' });

    res.attachment(row.file_name);                       // "save as" download with the right name
    res.setHeader('Content-Type', row.mime_type);
    res.setHeader('X-Content-Type-Options', 'nosniff');  // stops browsers from running uploaded HTML/scripts
    res.send(row.file_data);
  } catch (err) {
    next(err);
  }
};

// GET /api/files/:id/preview   (same bytes as download, but meant to be shown inside the app)
const previewFile = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid file id' });

    const row = await File.getFileContent(id, req.user.user_id);
    if (!row) return res.status(404).json({ message: 'File not found' });

    res.setHeader('Content-Type', row.mime_type);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox"); // never let the file run code
    res.send(row.file_data);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/files/:id   body: { "fileName": "new-name.pdf" }
const renameFile = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid file id' });

    const error = validateFileName((req.body || {}).fileName);
    if (error) return res.status(400).json({ message: error });

    const newName = req.body.fileName.trim();
    const done = await File.renameFile(id, req.user.user_id, newName, getExtension(newName));
    if (!done) return res.status(404).json({ message: 'File not found' });

    res.json({ file: await File.findFile(id, req.user.user_id) });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/files/:id/move   body: { "folderId": 3 }   (folderId null = move to the root level)
const moveFile = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid file id' });

    const body = req.body || {};
    if (!('folderId' in body)) return res.status(400).json({ message: 'folderId is required (use null for the root level)' });
    const folder = readOptionalId(body.folderId);
    if (!folder.ok) return res.status(400).json({ message: 'Invalid folderId' });

    if (folder.value && !(await File.folderBelongsToUser(folder.value, req.user.user_id))) {
      return res.status(404).json({ message: 'Folder not found' });
    }
    const done = await File.moveFile(id, req.user.user_id, folder.value);
    if (!done) return res.status(404).json({ message: 'File not found' });

    res.json({ file: await File.findFile(id, req.user.user_id) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/files/:id
const deleteFile = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ message: 'Invalid file id' });
    const done = await File.deleteFile(id, req.user.user_id);
    if (!done) return res.status(404).json({ message: 'File not found' });
    res.json({ message: 'File deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile, listFiles, getFile, downloadFile, previewFile, renameFile, moveFile, deleteFile };
