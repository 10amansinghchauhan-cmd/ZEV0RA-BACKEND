const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const mongoSanitize = require("express-mongo-sanitize");
const xss = require("xss-clean");
const swaggerUi = require("swagger-ui-express");

const config = require("./config/env");
const swaggerSpec = require("./config/swagger");
const routes = require("./routes");
const { globalLimiter } = require("./middleware/rateLimiter");
const errorHandler = require("./middleware/errorHandler");
const ApiError = require("./utils/ApiError");

const app = express();

// ---------- Security headers ----------
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// ---------- CORS allowlist ----------
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || config.corsOrigins.includes(origin)) return cb(null, true);
      return cb(new ApiError(403, "CORS: origin not allowed"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ---------- Logging ----------
if (!config.isProd) app.use(morgan("dev"));

// ---------- Parsers ----------
// Razorpay webhook needs the RAW body for signature verification — mount before JSON parser.
// type: () => true captures raw bytes for this path regardless of Content-Type.
app.use(`${config.apiPrefix}/payments/webhook`, express.raw({ type: () => true, limit: "2mb" }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// ---------- Sanitization (NoSQL injection + XSS) ----------
// Skipped for the Razorpay webhook: its raw signed body must not be mutated.
const isWebhook = (req) => req.originalUrl.startsWith(`${config.apiPrefix}/payments/webhook`);
const sanitizeMongo = mongoSanitize();
const sanitizeXss = xss();
app.use((req, res, next) => (isWebhook(req) ? next() : sanitizeMongo(req, res, next)));
app.use((req, res, next) => (isWebhook(req) ? next() : sanitizeXss(req, res, next)));

// ---------- Rate limiting ----------
app.use(globalLimiter);

// ---------- Health ----------
app.get("/health", (req, res) => {
  const mongoose = require("mongoose");
  res.json({
    success: true,
    status: "ok",
    service: "zevora-backend",
    version: "1.0.0",
    env: config.nodeEnv,
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ---------- API docs ----------
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ---------- Routes ----------
app.use(config.apiPrefix, routes);

// ---------- 404 ----------
app.use((req, res, next) => next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`)));

// ---------- Central error handler ----------
app.use(errorHandler);

module.exports = app;
