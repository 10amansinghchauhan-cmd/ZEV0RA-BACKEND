const rateLimit = require("express-rate-limit");

const jsonMessage = (msg) => ({ success: false, statusCode: 429, message: msg, errors: [] });

/** Global limiter — generous, stops abuse. */
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: jsonMessage("Too many requests, please try again later."),
});

/** Auth limiter — strict, protects login/register/reset endpoints. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: jsonMessage("Too many authentication attempts. Try again in 15 minutes."),
});

/** Payment limiter — prevents order/payment spam. */
const paymentLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: jsonMessage("Too many payment attempts. Try again later."),
});

/** AI limiter — protects provider quota/cost. */
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: jsonMessage("AI generation rate limit reached. Please wait."),
});

module.exports = { globalLimiter, authLimiter, paymentLimiter, aiLimiter };
