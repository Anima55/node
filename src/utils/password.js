const argon2 = require('argon2');

exports.hashPassword = (password) =>
  argon2.hash(password, { type: argon2.argon2id });

exports.comparePassword = (password, hash) =>
  argon2.verify(hash, password);