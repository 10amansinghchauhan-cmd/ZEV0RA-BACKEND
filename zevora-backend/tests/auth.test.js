require("./setup");
const request = require("supertest");
const app = require("../app");
const User = require("../models/User");

describe("Auth — registration & login", () => {
  it("registers a customer (never a staff/admin role)", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "Test User", email: "test@zevora.in", password: "secret123" });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe("test@zevora.in");
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.role).toBeUndefined();
  });

  it("rejects duplicate registration", async () => {
    await User.create({ name: "Dup", email: "dup@zevora.in", password: "secret123" });
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "Dup", email: "dup@zevora.in", password: "secret123" });
    expect(res.status).toBe(409);
  });

  it("rejects invalid registration payload", async () => {
    const res = await request(app)
      .post("/api/v1/auth/register")
      .send({ name: "X", email: "not-an-email", password: "123" });
    expect(res.status).toBe(400);
  });

  it("logs in and sets HttpOnly cookies", async () => {
    await User.create({ name: "Login User", email: "login@zevora.in", password: "secret123" });
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "login@zevora.in", password: "secret123" });
    expect(res.status).toBe(200);
    const cookies = res.headers["set-cookie"] || [];
    expect(cookies.some((c) => c.includes("zevora_access"))).toBe(true);
    expect(cookies.some((c) => c.includes("HttpOnly"))).toBe(true);
  });

  it("rejects wrong password", async () => {
    await User.create({ name: "Login User", email: "login2@zevora.in", password: "secret123" });
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "login2@zevora.in", password: "wrong-password" });
    expect(res.status).toBe(401);
  });

  it("rejects deactivated accounts", async () => {
    await User.create({ name: "Off User", email: "off@zevora.in", password: "secret123", isActive: false });
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "off@zevora.in", password: "secret123" });
    expect(res.status).toBe(403);
  });

  it("forgot-password always returns generic success", async () => {
    const res = await request(app)
      .post("/api/v1/auth/forgot-password")
      .send({ email: "nobody@zevora.in" });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
