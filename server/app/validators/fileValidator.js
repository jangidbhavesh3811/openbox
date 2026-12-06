// Turns "12" or 12 into the number 12. Returns null for anything that is not a positive whole number.
const parseId = (value) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// Reads an optional id. Missing, "" or "null" mean the root level (value: null).
// Returns { ok: true, value } or { ok: false } when the input is not a valid id.
const readOptionalId = (raw) => {
  if (raw === undefined || raw === null || raw === '' || raw === 'null') return { ok: true, value: null };
  const id = parseId(raw);
  return id ? { ok: true, value: id } : { ok: false };
};

// Cleans the name of an uploaded file: removes any folder path, hidden control characters and extra spaces
const cleanFileName = (name) => {
  const justName = String(name || '').split(/[\\/]/).pop();
  return justName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 255);
};

// Used when renaming. Returns an error message or null.
const validateFileName = (name) => {
  if (typeof name !== 'string') return 'fileName is required';
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > 255) return 'File name must be between 1 and 255 characters';
  if (/[\\/]/.test(trimmed)) return 'File name cannot contain / or \\';
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return 'File name contains invalid characters';
  if (trimmed === '.' || trimmed === '..') return 'Invalid file name';
  return null;
};

module.exports = { parseId, readOptionalId, cleanFileName, validateFileName };
