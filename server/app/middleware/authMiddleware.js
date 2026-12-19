const User = require('../models/userModel');
const { verifyToken, passwordFingerprint, fingerprintMatches } = require('../utils/token');

// Put this before any route that needs a logged-in user.
// The client must send the header:  Authorization: Bearer <token>
const protect = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    const found = await User.findAuthById(payload.userId);
    // The token must match the user's CURRENT password: after a password change, old tokens stop working
    if (!found || !payload.pv || !fingerprintMatches(payload.pv, passwordFingerprint(found.password_hash))) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    const { password_hash, ...user } = found; // the hash stays on the server
    req.user = user; // later routes can read req.user.user_id
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
