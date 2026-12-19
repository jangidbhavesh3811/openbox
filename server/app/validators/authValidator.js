const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Each function returns an error message (string) or null when the input is valid.
const validateRegister = (body = {}) => {
  const { name, email, password } = body;
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    return 'Name must be between 2 and 100 characters';
  }
  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()) || email.length > 255) {
    return 'Please enter a valid email address';
  }
  // bcrypt only reads the first 72 bytes of a password, so we cap the length there
  if (typeof password !== 'string' || password.length < 8 || password.length > 72) {
    return 'Password must be between 8 and 72 characters';
  }
  return null;
};

const validateLogin = (body = {}) => {
  const { email, password } = body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return 'Email and password are required';
  }
  return null;
};

const validatePasswordChange = (body = {}) => {
  const { currentPassword, newPassword } = body;
  if (typeof currentPassword !== 'string' || !currentPassword) return 'Current password is required';
  if (typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 72) {
    return 'New password must be between 8 and 72 characters';
  }
  return null;
};

module.exports = { validateRegister, validateLogin, validatePasswordChange };
