// Returns an error message or null when the folder name is valid
const validateFolderName = (name) => {
  if (typeof name !== 'string') return 'folderName is required';
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > 255) return 'Folder name must be between 1 and 255 characters';
  if (/[\\/]/.test(trimmed)) return 'Folder name cannot contain / or \\';
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return 'Folder name contains invalid characters';
  if (trimmed === '.' || trimmed === '..') return 'Invalid folder name';
  return null;
};

module.exports = { validateFolderName };
