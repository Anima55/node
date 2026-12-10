const { randomUUID } = require('node:crypto');
const jwt = require('jsonwebtoken');

// username — опційний (для зручних сповіщень), старі токени без нього теж працюють
exports.generateAccessToken = (userId, role, username = null) =>
  jwt.sign(
    { userId, role, ...(username && { username }) },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );

exports.generateRefreshToken = (userId) =>
  jwt.sign(
    { userId, jti: randomUUID() },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
  );

exports.verifyAccessToken = (t) => jwt.verify(t, process.env.JWT_SECRET);
exports.verifyRefreshToken = (t) => jwt.verify(t, process.env.REFRESH_TOKEN_SECRET);