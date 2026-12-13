const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

// Any URL that matched no route
function notFound(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// Express knows this is an error handler because it has 4 arguments
function errorHandler(err, req, res, next) {
  // If a response has already started, let Express close the connection
  if (res.headersSent) return next(err);

  let status = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body is not valid JSON';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large';
  } else if (err.code === 11000) {
    // MongoDB duplicate key, e.g. a second budget for the same month
    status = 409;
    message = 'Duplicate value';
    details = Object.keys(err.keyValue || {}).map((field) => ({
      field,
      message: `${field} already exists`,
    }));
  }

  if (status >= 500) {
    console.error(err);
    message = 'Internal server error'; // never leak internals to the client
  }

  res.status(status).json({ error: { message, ...(details && { details }) } });
}

module.exports = { notFound, errorHandler };