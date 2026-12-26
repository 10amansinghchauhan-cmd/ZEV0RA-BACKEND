const config = require("../config/env");
const ApiError = require("../utils/ApiError");

/**
 * Centralized error handler. Never leaks stacks or internals in production.
 * eslint-disable-next-line no-unused-vars
 */
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || [];

  // Mongoose validation
  if (err.name === "ValidationError") {
    status = 400;
    errors = Object.values(err.errors).map((e) => e.message);
    message = "Validation failed";
  }
  // Duplicate key
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "field";
    message = `Duplicate value for ${field}`;
  }
  // Mongoose cast (bad ObjectId)
  if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}`;
  }
  // JWT
  if (err.name === "JsonWebTokenError") {
    status = 401;
    message = "Invalid token";
  }
  if (err.name === "TokenExpiredError") {
    status = 401;
    message = "Token expired";
  }
  // Multer
  if (err.code === "LIMIT_FILE_SIZE") {
    status = 413;
    message = "File too large";
  }

  if (!config.isProd && status === 500) {
    // eslint-disable-next-line no-console
    console.error("[error]", err);
  }

  return res.status(status).json({
    success: false,
    statusCode: status,
    message,
    errors,
    ...(config.isProd ? {} : { stack: err.stack }),
  });
};

module.exports = errorHandler;
