const ApiError = require('../utils/ApiError');

const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  let { statusCode, message, details } = err;

  if (err.code === 'P2002') {
    statusCode = 409; message = 'Unique constraint violation'; details = err.meta?.target;
  } else if (err.code === 'P2025') {
    statusCode = 404; message = 'Record not found';
  } else if (err.code === 'P2003') {
    statusCode = 400; message = 'Foreign key constraint failed';
  }

  if (!statusCode) statusCode = 500;
  if (!message) message = 'Internal server error';

  console.error(`[ERROR] ${statusCode}: ${message}`, details || '');

  res.status(statusCode).json({
    success: false,
    message,
    ...(details && { details }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };