const path = require('path');
const Share = require('../models/shareModel');
const File = require('../models/fileModel');
const User = require('../models/userModel');
const { parseId, validateFileName } = require('../validators/fileValidator');
const { isValidPermission, validateShare, hasPermission } = require('../validators/shareValidator');

const getExtension = (name) => path.extname(name).slice(1).toLowerCase().slice(0, 20) || null;

// POST /api/shares   body: { "fileId": 1, "email": "friend@example.com", "permission": "view" }
// If the file is already shared with that person, their permission is updated instead.
const shareFile = async (req, res, next) => {
  try {
    const body = req.body || {};
    const fileId = parseId(body.fileId);
    if (!fileId) return res.status(400).json({ message: 'A valid fileId is required' });
    const error = validateShare(body);
    if (error) return res.status(400).json({ message: error });

    const ownerId = req.user.user_id;
    if (!(await File.findFile(fileId, ownerId))) return res.status(404).json({ message: 'File not found' });

    const recipient = await User.findByEmail(body.email.trim().toLowerCase());
    if (!recipient) return res.status(404).json({ message: 'No user found with that email' });
    if (recipient.user_id === ownerId) return res.status(400).json({ message: 'You cannot share a file with yourself' });

    const existing = await Share.findShare(fileId, recipient.user_id);
    if (existing) {
      const share = await Share.updatePermission(existing.share_id, ownerId, body.permission);
      return res.json({ share });
    }
    const share = await Share.createShare({ fileId, ownerId, recipientId: recipient.user_id, permission: body.permission });
    res.status(201).json({ share });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'This file is already shared with that user' });
    next(err);
  }
};

// GET /api/shares/sent   (add ?fileId=3 to see who one file is shared with)
const listSent = async (req, res, next) => {
  try {
    let fileId = null;
    if (req.query.fileId !== undefined) {
      fileId = parseId(req.query.fileId);
      if (!fileId) return res.status(400).json({ message: 'Invalid fileId' });
    }
    res.json({ shares: await Share.listSent(req.user.user_id, fileId) });
  } catch (err) {
    next(err);
  }
};

// GET /api/shares/received
const listReceived = async (req, res, next) => {
  try {
    res.json({ files: await Share.listReceived(req.user.user_id) });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/shares/:shareId   body: { "permission": "download" }   (owner only)
const changePermission = async (req, res, next) => {
  try {
    const shareId = parseId(req.params.shareId);
    if (!shareId) return res.status(400).json({ message: 'Invalid share id' });
    if (!isValidPermission((req.body || {}).permission)) {
      return res.status(400).json({ message: 'permission must be one of: view, download, edit' });
    }
    const share = await Share.updatePermission(shareId, req.user.user_id, req.body.permission);
    if (!share) return res.status(404).json({ message: 'Share not found' });
    res.json({ share });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/shares/:shareId   (the owner revokes it, or the recipient removes it from their list)
const removeShare = async (req, res, next) => {
  try {
    const shareId = parseId(req.params.shareId);
    if (!shareId) return res.status(400).json({ message: 'Invalid share id' });
    if (!(await Share.deleteShare(shareId, req.user.user_id))) {
      return res.status(404).json({ message: 'Share not found' });
    }
    res.json({ message: 'Share removed' });
  } catch (err) {
    next(err);
  }
};

// GET /api/shares/received/:fileId   (any permission)
const getReceivedFile = async (req, res, next) => {
  try {
    const fileId = parseId(req.params.fileId);
    if (!fileId) return res.status(400).json({ message: 'Invalid file id' });
    const file = await Share.findReceived(fileId, req.user.user_id);
    if (!file) return res.status(404).json({ message: 'File not found' });
    res.json({ file });
  } catch (err) {
    next(err);
  }
};

// GET /api/shares/received/:fileId/download   (needs "download" or "edit")
const downloadReceivedFile = async (req, res, next) => {
  try {
    const fileId = parseId(req.params.fileId);
    if (!fileId) return res.status(400).json({ message: 'Invalid file id' });

    const share = await Share.findShare(fileId, req.user.user_id);
    if (!share) return res.status(404).json({ message: 'File not found' });
    if (!hasPermission(share.permission, 'download')) {
      return res.status(403).json({ message: 'You do not have permission to download this file' });
    }

    const row = await Share.getReceivedContent(fileId, req.user.user_id);
    res.attachment(row.file_name);
    res.setHeader('Content-Type', row.mime_type);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(row.file_data);
  } catch (err) {
    next(err);
  }
};

// GET /api/shares/received/:fileId/preview   (any permission: even "view" may look at the file)
const previewReceivedFile = async (req, res, next) => {
  try {
    const fileId = parseId(req.params.fileId);
    if (!fileId) return res.status(400).json({ message: 'Invalid file id' });

    const row = await Share.getReceivedContent(fileId, req.user.user_id);
    if (!row) return res.status(404).json({ message: 'File not found' });

    res.setHeader('Content-Type', row.mime_type);
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.send(row.file_data);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/shares/received/:fileId   body: { "fileName": "new-name.txt" }   (needs "edit")
const renameReceivedFile = async (req, res, next) => {
  try {
    const fileId = parseId(req.params.fileId);
    if (!fileId) return res.status(400).json({ message: 'Invalid file id' });

    const share = await Share.findShare(fileId, req.user.user_id);
    if (!share) return res.status(404).json({ message: 'File not found' });
    if (!hasPermission(share.permission, 'edit')) {
      return res.status(403).json({ message: 'You do not have permission to edit this file' });
    }

    const error = validateFileName((req.body || {}).fileName);
    if (error) return res.status(400).json({ message: error });

    const newName = req.body.fileName.trim();
    // The file belongs to the owner, so the rename runs as the owner
    await File.renameFile(fileId, share.owner_id, newName, getExtension(newName));
    res.json({ file: await Share.findReceived(fileId, req.user.user_id) });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  shareFile, listSent, listReceived, changePermission, removeShare,
  getReceivedFile, downloadReceivedFile, previewReceivedFile, renameReceivedFile,
};
