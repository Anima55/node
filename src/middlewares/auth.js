const { verifyAccessToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

exports.authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Токен аутентифікації відсутній'));
  }
  try {
    req.user = verifyAccessToken(authHeader.slice(7));
    next();
  } catch {
    next(new ApiError(401, 'Недійсний або прострочений токен'));
  }
};