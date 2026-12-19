const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const { signToken } = require('../utils/token');
const { validateRegister, validateLogin, validatePasswordChange } = require('../validators/authValidator');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const error = validateRegister(req.body);
    if (error) return res.status(400).json({ message: error });

    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();

    if (await User.findByEmail(email)) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // Hash the password: we store the scrambled version, never the real password
    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await User.create({ name, email, passwordHash });

    res.status(201).json({ user, token: signToken(user, passwordHash) });
  } catch (err) {
    // 23505 = PostgreSQL "unique violation" (two people registered the same email at the same moment)
    if (err.code === '23505') {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const error = validateLogin(req.body);
    if (error) return res.status(400).json({ message: error });

    const email = req.body.email.trim().toLowerCase();
    const found = await User.findByEmail(email);

    // Same message for "no such email" and "wrong password", so attackers can't discover which emails exist
    const passwordOk = found && (await bcrypt.compare(req.body.password, found.password_hash));
    if (!passwordOk) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const { password_hash, ...user } = found; // remove the hash before replying
    res.json({ user, token: signToken(user, password_hash) });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me  (needs a valid token)
const me = (req, res) => {
  res.json({ user: req.user });
};

// PATCH /api/auth/password   body: { "currentPassword": "...", "newPassword": "..." }
// Every token made before the change stops working (other devices are logged out).
// The reply contains a fresh token so the person changing the password stays logged in here.
// A wrong current password answers 400 (not 401), because 401 would log the person out in the app.
const changePassword = async (req, res, next) => {
  try {
    const error = validatePasswordChange(req.body);
    if (error) return res.status(400).json({ message: error });
    const { currentPassword, newPassword } = req.body;

    const found = await User.findAuthById(req.user.user_id);
    if (!(await bcrypt.compare(currentPassword, found.password_hash))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ message: 'New password must be different from the current one' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.updatePassword(req.user.user_id, passwordHash);
    res.json({ message: 'Password changed', token: signToken(req.user, passwordHash) });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, me, changePassword };
