const pool = require('../config/db');

const SHARE_COLUMNS = 'share_id, file_id, owner_id, recipient_id, permission, shared_at';

const findShare = async (fileId, recipientId) => {
  const { rows } = await pool.query(
    `SELECT ${SHARE_COLUMNS} FROM file_share WHERE file_id = $1 AND recipient_id = $2`,
    [fileId, recipientId]
  );
  return rows[0] || null;
};

const createShare = async ({ fileId, ownerId, recipientId, permission }) => {
  const { rows } = await pool.query(
    `INSERT INTO file_share (file_id, owner_id, recipient_id, permission)
     VALUES ($1, $2, $3, $4) RETURNING ${SHARE_COLUMNS}`,
    [fileId, ownerId, recipientId, permission]
  );
  return rows[0];
};

// Only the owner of the share can change its permission
const updatePermission = async (shareId, ownerId, permission) => {
  const { rows } = await pool.query(
    `UPDATE file_share SET permission = $3
     WHERE share_id = $1 AND owner_id = $2 RETURNING ${SHARE_COLUMNS}`,
    [shareId, ownerId, permission]
  );
  return rows[0] || null;
};

// The owner can revoke a share, and the recipient can remove it from their own list
const deleteShare = async (shareId, userId) => {
  const { rowCount } = await pool.query(
    'DELETE FROM file_share WHERE share_id = $1 AND (owner_id = $2 OR recipient_id = $2)',
    [shareId, userId]
  );
  return rowCount > 0;
};

// Shares I created (optionally only for one file)
const listSent = async (ownerId, fileId = null) => {
  const { rows } = await pool.query(
    `SELECT s.share_id, s.permission, s.shared_at, f.file_id, f.file_name,
            u.user_id AS recipient_id, u.name AS recipient_name, u.email AS recipient_email
     FROM file_share s
     JOIN files f ON f.file_id = s.file_id
     JOIN users u ON u.user_id = s.recipient_id
     WHERE s.owner_id = $1 AND ($2::int IS NULL OR s.file_id = $2::int)
     ORDER BY s.shared_at DESC`,
    [ownerId, fileId]
  );
  return rows;
};

// Files shared with me. folder_id and file_data are left out on purpose:
// the owner's folder structure is private, and the bytes are only sent on download.
const RECEIVED_SELECT = `
  SELECT s.share_id, s.permission, s.shared_at, s.owner_id,
         f.file_id, f.file_name, f.updated_at,
         m.mime_type, m.file_size, m.file_extension,
         u.name AS owner_name, u.email AS owner_email
  FROM file_share s
  JOIN files f ON f.file_id = s.file_id
  JOIN file_metadata m ON m.file_id = f.file_id
  JOIN users u ON u.user_id = s.owner_id`;

const listReceived = async (recipientId) => {
  const { rows } = await pool.query(
    `${RECEIVED_SELECT} WHERE s.recipient_id = $1 ORDER BY s.shared_at DESC`,
    [recipientId]
  );
  return rows;
};

const findReceived = async (fileId, recipientId) => {
  const { rows } = await pool.query(
    `${RECEIVED_SELECT} WHERE s.recipient_id = $1 AND s.file_id = $2`,
    [recipientId, fileId]
  );
  return rows[0] || null;
};

const getReceivedContent = async (fileId, recipientId) => {
  const { rows } = await pool.query(
    `SELECT f.file_name, f.file_data, m.mime_type
     FROM file_share s
     JOIN files f ON f.file_id = s.file_id
     JOIN file_metadata m ON m.file_id = f.file_id
     WHERE s.recipient_id = $1 AND s.file_id = $2`,
    [recipientId, fileId]
  );
  return rows[0] || null;
};

module.exports = {
  findShare, createShare, updatePermission, deleteShare,
  listSent, listReceived, findReceived, getReceivedContent,
};
