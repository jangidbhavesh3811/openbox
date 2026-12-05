const bcrypt = require('bcryptjs');
const User = require('../models/userModel');
const { signToken } = require('../utils/token');
const { validateRegister, validateLogin } = require('../validators/authValidator');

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

    res.status(201).json({ user, token: signToken(user) });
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
    res.json({ user, token: signToken(user) });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me  (needs a valid token)
const me = (req, res) => {
  res.json({ user: req.user });
};

module.exports = { register, login, me };
