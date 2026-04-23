const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { ZodError } = require('zod');

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    // Handle Zod Validation Errors
    if (error instanceof ZodError) {
      const formattedErrors = error.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      }));
      error = new ApiError(400, 'Validation Error', formattedErrors, error.stack);
    } 
    // Handle Prisma Errors (Unique constraint, etc)
    else if (error.code === 'P2002') {
      const field = error.meta?.target?.[0] || 'Field';
      error = new ApiError(409, `${field} already exists`, [], error.stack);
    }
    // Handle generic errors
    else {
      const statusCode = error.statusCode || 500;
      const message = error.message || 'Internal Server Error';
      error = new ApiError(statusCode, message, [], error.stack);
    }
  }

  const response = {
    ...error,
    message: error.message,
    ...(env.NODE_ENV === 'development' ? { stack: error.stack } : {}),
  };

  res.status(error.statusCode).json(response);
};

module.exports = errorHandler;
