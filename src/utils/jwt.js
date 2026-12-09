const { randomUUID } = require('node:crypto');
const jwt = require('jsonwebtoken');

exports.generateAccessToken = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });

exports.generateRefreshToken = (userId) =>
  jwt.sign(
    { userId, jti: randomUUID() },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
  );

exports.verifyAccessToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
exports.verifyRefreshToken = (token) => jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);