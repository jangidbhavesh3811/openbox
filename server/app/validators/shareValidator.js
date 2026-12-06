const PERMISSIONS = ['view', 'download', 'edit'];

// Each level includes the ones before it: view < download < edit
const LEVEL = { view: 1, download: 2, edit: 3 };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidPermission = (p) => typeof p === 'string' && PERMISSIONS.includes(p);

// Returns an error message or null
const validateShare = (body = {}) => {
  if (typeof body.email !== 'string' || !EMAIL_PATTERN.test(body.email.trim())) {
    return 'Please enter a valid recipient email address';
  }
  if (!isValidPermission(body.permission)) {
    return `permission must be one of: ${PERMISSIONS.join(', ')}`;
  }
  return null;
};

// True when a user holding `have` is allowed to do something that needs `need`
const hasPermission = (have, need) => LEVEL[have] >= LEVEL[need];

module.exports = { PERMISSIONS, isValidPermission, validateShare, hasPermission };
