const pool = require('../config/db');

const COLUMNS = 'folder_id, folder_name, parent_folder_id, created_at';

const create = async ({ userId, parentId, name }) => {
  const { rows } = await pool.query(
    `INSERT INTO folders (user_id, parent_folder_id, folder_name)
     VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
    [userId, parentId, name]
  );
  return rows[0];
};

const findById = async (folderId, userId) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM folders WHERE folder_id = $1 AND user_id = $2`,
    [folderId, userId]
  );
  return rows[0] || null;
};

// Folders directly inside parentId (null = root level)
const listChildren = async (userId, parentId) => {
  const { rows } = await pool.query(
    `SELECT ${COLUMNS} FROM folders
     WHERE user_id = $1 AND parent_folder_id IS NOT DISTINCT FROM $2::int
     ORDER BY folder_name`,
    [userId, parentId]
  );
  return rows;
};

// The breadcrumb: every parent from the top level down to this folder.
// Example: Documents > College > Projects. Walks upward with a recursive query.
const getPath = async (folderId, userId) => {
  const { rows } = await pool.query(
    `WITH RECURSIVE ancestors AS (
       SELECT folder_id, folder_name, parent_folder_id, 0 AS depth
       FROM folders WHERE folder_id = $1 AND user_id = $2
       UNION ALL
       SELECT f.folder_id, f.folder_name, f.parent_folder_id, a.depth + 1
       FROM folders f JOIN ancestors a ON f.folder_id = a.parent_folder_id
     )
     SELECT folder_id, folder_name FROM ancestors ORDER BY depth DESC`,
    [folderId, userId]
  );
  return rows;
};

// True if targetId is the folder itself or sits anywhere inside it.
// Used to stop a folder being moved into itself (that would create a loop).
const isSelfOrDescendant = async (folderId, userId, targetId) => {
  const { rowCount } = await pool.query(
    `WITH RECURSIVE inside AS (
       SELECT folder_id FROM folders WHERE folder_id = $1 AND user_id = $2
       UNION ALL
       SELECT f.folder_id FROM folders f JOIN inside i ON f.parent_folder_id = i.folder_id
     )
     SELECT 1 FROM inside WHERE folder_id = $3`,
    [folderId, userId, targetId]
  );
  return rowCount > 0;
};

const rename = async (folderId, userId, name) => {
  const { rows } = await pool.query(
    `UPDATE folders SET folder_name = $3 WHERE folder_id = $1 AND user_id = $2 RETURNING ${COLUMNS}`,
    [folderId, userId, name]
  );
  return rows[0] || null;
};

const move = async (folderId, userId, newParentId) => {
  const { rows } = await pool.query(
    `UPDATE folders SET parent_folder_id = $3 WHERE folder_id = $1 AND user_id = $2 RETURNING ${COLUMNS}`,
    [folderId, userId, newParentId]
  );
  return rows[0] || null;
};

// Deleting a folder also deletes its subfolders and all the files inside (ON DELETE CASCADE)
const remove = async (folderId, userId) => {
  const { rowCount } = await pool.query('DELETE FROM folders WHERE folder_id = $1 AND user_id = $2', [folderId, userId]);
  return rowCount > 0;
};

module.exports = { create, findById, listChildren, getPath, isSelfOrDescendant, rename, move, remove };
