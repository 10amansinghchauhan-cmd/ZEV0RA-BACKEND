/**
 * ZEVORA Backend — entry point.
 * Boots the Express app, connects MongoDB, starts background jobs,
 * and handles graceful shutdown.
 */
const http = require("http");
const config = require("./config/env");
const connectDB = require("./config/db");
const app = require("./app");
const { startLowStockJob } = require("./jobs/lowStockCheck");

const PORT = config.port;

const start = async () => {
  await connectDB();
  startLowStockJob();

  const server = http.createServer(app);
  server.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] ZEVORA API running on http://localhost:${PORT}`);
    // eslint-disable-next-line no-console
    console.log(`[server] Docs: http://localhost:${PORT}/api-docs · Health: http://localhost:${PORT}/health`);
  });

  const shutdown = (signal) => {
    // eslint-disable-next-line no-console
    console.log(`[server] ${signal} received — shutting down gracefully…`);
    server.close(async () => {
      const mongoose = require("mongoose");
      await mongoose.connection.close();
      // eslint-disable-next-line no-console
      console.log("[server] Closed.");
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("unhandledRejection", (err) => {
    // eslint-disable-next-line no-console
    console.error("[server] Unhandled rejection:", err.message);
    if (config.isProd) process.exit(1);
  });
  process.on("uncaughtException", (err) => {
    // eslint-disable-next-line no-console
    console.error("[server] Uncaught exception:", err.message);
    if (config.isProd) process.exit(1);
  });
};

start();
