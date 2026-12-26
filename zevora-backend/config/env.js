/**
 * Centralized environment configuration.
 * Validates required variables at boot so misconfiguration fails fast
 * (in production) instead of surfacing as obscure runtime errors.
 */
require("dotenv").config();

const REQUIRED = ["MONGO_URI", "JWT_SECRET", "JWT_REFRESH_SECRET"];

const missing = REQUIRED.filter((key) => !process.env[key]);
if (missing.length && process.env.NODE_ENV === "production") {
  // eslint-disable-next-line no-console
  console.error(`[env] Missing required variables: ${missing.join(", ")}`);
  process.exit(1);
} else if (missing.length) {
  // eslint-disable-next-line no-console
  console.warn(`[env] Warning — missing variables (dev mode): ${missing.join(", ")}`);
}

const parseOrigins = (raw) =>
  (raw || "http://localhost:5173")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT, 10) || 5000,
  apiPrefix: process.env.API_PREFIX || "/api/v1",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/zevora",
  jwt: {
    secret: process.env.JWT_SECRET || "dev-only-insecure-secret-change-me",
    expire: process.env.JWT_EXPIRE || "15m",
    refreshSecret: process.env.JWT_REFRESH_SECRET || "dev-only-insecure-refresh-secret",
    refreshExpire: process.env.JWT_REFRESH_EXPIRE || "7d",
  },
  cookie: {
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
  },
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS || process.env.FRONTEND_URL),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    url: process.env.CLOUDINARY_URL || "",
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET || "",
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
    currency: process.env.RAZORPAY_CURRENCY || "INR",
  },
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.EMAIL_FROM || "ZEVORA <no-reply@zevora.in>",
  },
  ai: {
    provider: process.env.AI_PROVIDER || "openai",
    openaiKey: process.env.OPENAI_API_KEY || "",
    replicateToken: process.env.REPLICATE_API_TOKEN || "",
    costGenerate: parseInt(process.env.AI_CREDIT_COST_GENERATE, 10) || 5,
    costEnhance: parseInt(process.env.AI_CREDIT_COST_ENHANCE, 10) || 2,
  },
  pricing: {
    freeShippingThreshold: parseInt(process.env.FREE_SHIPPING_THRESHOLD, 10) || 1499,
    standardShippingFee: parseInt(process.env.STANDARD_SHIPPING_FEE, 10) || 99,
    expressShippingFee: parseInt(process.env.EXPRESS_SHIPPING_FEE, 10) || 199,
    customPrintChargePerSide: parseInt(process.env.CUSTOM_PRINT_CHARGE_PER_SIDE, 10) || 199,
    lowStockThreshold: parseInt(process.env.LOW_STOCK_THRESHOLD, 10) || 10,
  },
  isProd: process.env.NODE_ENV === "production",
};

module.exports = config;
