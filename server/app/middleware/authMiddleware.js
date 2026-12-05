const User = require('../models/userModel');
const { verifyToken } = require('../utils/token');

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

    const user = await User.findById(payload.userId);
    if (!user) return res.status(401).json({ message: 'Invalid or expired token' });

    req.user = user; // later routes can read req.user.user_id
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
