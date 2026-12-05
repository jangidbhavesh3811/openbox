const jwt = require('jsonwebtoken');

// Creates a signed token that proves "this request comes from user X"
const signToken = (user) =>
  jwt.sign({ userId: user.user_id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

// Throws an error if the token is fake, changed or expired
const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

module.exports = { signToken, verifyToken };
