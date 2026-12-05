import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} was not found.`, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  let statusCode = error.statusCode || 500;
  let message = error.message || 'An unexpected server error occurred.';
  let code = error.code || 'INTERNAL_ERROR';
  let details = error.details;
  if (error.name === 'ValidationError') {
    statusCode = 400; code = 'VALIDATION_ERROR'; message = 'One or more fields are invalid.';
    details = Object.fromEntries(Object.entries(error.errors).map(([field, value]) => [field, value.message]));
  }
  if (error.code === 11000) {
    statusCode = 409; code = 'DUPLICATE_RECORD';
    const field = Object.keys(error.keyPattern || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  }
  if (error.name === 'CastError') { statusCode = 400; code = 'INVALID_ID'; message = `${error.path || 'Record'} ID is invalid.`; }
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') { statusCode = 401; code = 'INVALID_TOKEN'; message = 'Your session is invalid or has expired.'; }
  if (statusCode >= 500) console.error(error);
  const response = { success: false, message, code };
  if (details) response.details = details;
  if (process.env.NODE_ENV !== 'production' && error.stack) response.stack = error.stack;
  return res.status(statusCode).json(response);
}
