const mongoose = require("mongoose");
const config = require("./env");

/**
 * MongoDB connection with retry + graceful degradation.
 * In production a failed connection exits the process (fail fast).
 * In development the API still boots so /health can report DB status.
 */
const connectDB = async () => {
  const maxRetries = 5;
  let attempt = 0;

  const tryConnect = async () => {
    attempt += 1;
    try {
      const conn = await mongoose.connect(config.mongoUri, {
        serverSelectionTimeoutMS: 8000,
      });
      // eslint-disable-next-line no-console
      console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
      return true;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[db] Connection attempt ${attempt}/${maxRetries} failed: ${err.message}`);
      if (attempt >= maxRetries) {
        if (config.isProd) {
          // eslint-disable-next-line no-console
          console.error("[db] Exiting — database unreachable in production.");
          process.exit(1);
        }
        // eslint-disable-next-line no-console
        console.warn("[db] Continuing without DB (dev mode). Set MONGO_URI to enable data APIs.");
        return false;
      }
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      return tryConnect();
    }
  };

  return tryConnect();
};

module.exports = connectDB;
