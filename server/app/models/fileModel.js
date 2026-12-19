const pool = require('../config/db');

// Columns we send to the client. IMPORTANT: file_data (the actual bytes) is NOT here,
// because listing files must stay fast and light.
const META_SELECT = `
  SELECT f.file_id, f.file_name, f.folder_id, f.created_at, f.updated_at,
         m.mime_type, m.file_size, m.file_extension
  FROM files f
  JOIN file_metadata m ON m.file_id = f.file_id`;

const folderBelongsToUser = async (folderId, userId) => {
  const { rowCount } = await pool.query(
    'SELECT 1 FROM folders WHERE folder_id = $1 AND user_id = $2',
    [folderId, userId]
  );
  return rowCount > 0;
};

// Saves the file and its metadata together. If one insert fails, both are cancelled (transaction).
const createFile = async ({ userId, folderId, fileName, fileData, mimeType, fileSize, extension, quotaBytes }) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Lock this user's row so two uploads at the same moment cannot both squeeze under the limit
    await client.query('SELECT 1 FROM users WHERE user_id = $1 FOR UPDATE', [userId]);
    const { rows: usage } = await client.query(
      `SELECT COALESCE(SUM(m.file_size), 0)::bigint AS used
       FROM files f JOIN file_metadata m ON m.file_id = f.file_id
       WHERE f.user_id = $1`,
      [userId]
    );
    if (usage[0].used + fileSize > quotaBytes) {
      const err = new Error('Not enough storage space');
      err.code = 'QUOTA_EXCEEDED';
      err.used = usage[0].used;
      throw err; // the catch below cancels (ROLLBACK) the transaction
    }

    const { rows } = await client.query(
      `INSERT INTO files (user_id, folder_id, file_name, file_data)
       VALUES ($1, $2, $3, $4) RETURNING file_id`,
      [userId, folderId, fileName, fileData]
    );
    const fileId = rows[0].file_id;
    await client.query(
      `INSERT INTO file_metadata (file_id, mime_type, file_size, file_extension)
       VALUES ($1, $2, $3, $4)`,
      [fileId, mimeType, fileSize, extension]
    );
    await client.query('COMMIT');
    return fileId;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// How much the user stores in total (only files they own count; files shared WITH them do not)
const getUsage = async (userId) => {
  const { rows } = await pool.query(
    `SELECT COALESCE(SUM(m.file_size), 0)::bigint AS used, COUNT(f.file_id)::bigint AS file_count
     FROM files f JOIN file_metadata m ON m.file_id = f.file_id
     WHERE f.user_id = $1`,
    [userId]
  );
  return { used: rows[0].used, fileCount: rows[0].file_count };
};

// folderId = null means the root level
const listFiles = async (userId, folderId) => {
  const { rows } = await pool.query(
    `${META_SELECT}
     WHERE f.user_id = $1 AND f.folder_id IS NOT DISTINCT FROM $2::int
     ORDER BY f.file_name`,
    [userId, folderId]
  );
  return rows;
};

// Every query below includes user_id, so a user can only touch their own files
const findFile = async (fileId, userId) => {
  const { rows } = await pool.query(`${META_SELECT} WHERE f.file_id = $1 AND f.user_id = $2`, [fileId, userId]);
  return rows[0] || null;
};

// The only function that reads the actual bytes (used by download)
const getFileContent = async (fileId, userId) => {
  const { rows } = await pool.query(
    `SELECT f.file_name, f.file_data, m.mime_type
     FROM files f JOIN file_metadata m ON m.file_id = f.file_id
     WHERE f.file_id = $1 AND f.user_id = $2`,
    [fileId, userId]
  );
  return rows[0] || null;
};

const renameFile = async (fileId, userId, newName, extension) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rowCount } = await client.query(
      'UPDATE files SET file_name = $3, updated_at = NOW() WHERE file_id = $1 AND user_id = $2',
      [fileId, userId, newName]
    );
    if (rowCount === 0) {
      await client.query('ROLLBACK');
      return false;
    }
    await client.query(
      'UPDATE file_metadata SET file_extension = $2, last_modified = NOW() WHERE file_id = $1',
      [fileId, extension]
    );
    await client.query('COMMIT');
    return true;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

// folderId = null moves the file to the root level
const moveFile = async (fileId, userId, folderId) => {
  const { rowCount } = await pool.query(
    'UPDATE files SET folder_id = $3, updated_at = NOW() WHERE file_id = $1 AND user_id = $2',
    [fileId, userId, folderId]
  );
  return rowCount > 0;
};

// file_metadata (and later file_share) rows are removed automatically (ON DELETE CASCADE)
const deleteFile = async (fileId, userId) => {
  const { rowCount } = await pool.query('DELETE FROM files WHERE file_id = $1 AND user_id = $2', [fileId, userId]);
  return rowCount > 0;
};

module.exports = { folderBelongsToUser, createFile, getUsage, listFiles, findFile, getFileContent, renameFile, moveFile, deleteFile };
