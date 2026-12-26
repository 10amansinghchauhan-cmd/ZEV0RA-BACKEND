/**
 * Test setup — required FIRST in every test file (before ../app) so env
 * vars exist before config/env.js captures them at load time.
 * Boots an in-memory MongoDB for the whole suite.
 */
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-at-least-32-chars-long!!";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-at-least-32-chars!!";
process.env.RAZORPAY_KEY_SECRET = "test-secret-key";
process.env.RAZORPAY_WEBHOOK_SECRET = "test-webhook-secret";
process.env.COOKIE_SECURE = "false";

const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
}, 180000);

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany();
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
}, 60000);

module.exports = {};
