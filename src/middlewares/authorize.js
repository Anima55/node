const ApiError = require('../utils/ApiError');

exports.authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return next(new ApiError(401, 'Необхідна аутентифікація'));
  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'Недостатньо прав'));
  }
  next();
};