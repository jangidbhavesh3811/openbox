const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// A short fingerprint of the user's CURRENT password hash (made with the secret key, so it reveals nothing).
// It is stored inside the token. When the password changes, the fingerprint changes,
// so every token created before the change stops working. That logs out all other devices.
const passwordFingerprint = (passwordHash) =>
  crypto.createHmac('sha256', process.env.JWT_SECRET).update(passwordHash).digest('hex').slice(0, 16);

const fingerprintMatches = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

// Creates a signed token that proves "this request comes from user X"
const signToken = (user, passwordHash) =>
  jwt.sign({ userId: user.user_id, pv: passwordFingerprint(passwordHash) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

// Throws an error if the token is fake, changed or expired
const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

module.exports = { signToken, verifyToken, passwordFingerprint, fingerprintMatches };
