require("./setup");
const request = require("supertest");
const app = require("../app");
const User = require("../models/User");
const Staff = require("../models/Staff");
const Role = require("../models/Role");
const Department = require("../models/Department");
const { ROLES, ROLE_PERMISSIONS } = require("../utils/constants");

const seedAccess = async () => {
  const roles = {};
  for (const [name, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    roles[name] = await Role.create({ name, label: name, permissions });
  }
  const dept = await Department.create({ name: "Design" });
  return { roles, dept };
};

const loginAs = async (email, password) => {
  const res = await request(app).post("/api/v1/auth/login").send({ email, password });
  expect(res.status).toBe(200);
  return (res.headers["set-cookie"] || []).map((c) => c.split(";")[0]).join("; ");
};

describe("RBAC — role & permission enforcement", () => {
  it("customer cannot access admin staff list", async () => {
    await User.create({ name: "Cust", email: "cust@zevora.in", password: "secret123" });
    const cookie = await loginAs("cust@zevora.in", "secret123");
    const res = await request(app).get("/api/v1/admin/staff").set("Cookie", cookie);
    expect(res.status).toBe(403);
  });

  it("customer cannot create products", async () => {
    await User.create({ name: "Cust", email: "cust2@zevora.in", password: "secret123" });
    const cookie = await loginAs("cust2@zevora.in", "secret123");
    const res = await request(app)
      .post("/api/v1/products")
      .set("Cookie", cookie)
      .send({ name: "Hack Tee", category: "x", price: 1 });
    expect(res.status).toBe(403);
  });

  it("staff without product:create cannot create products", async () => {
    const { roles, dept } = await seedAccess();
    await Staff.create({ name: "Designer", email: "des@zevora.in", password: "password123", role: roles[ROLES.DESIGN_STAFF]._id, department: dept._id });
    const cookie = await loginAs("des@zevora.in", "password123");
    const res = await request(app)
      .post("/api/v1/products")
      .set("Cookie", cookie)
      .send({ name: "Hack Tee", category: "x", price: 1 });
    expect(res.status).toBe(403);
  });

  it("super admin can list staff", async () => {
    const { roles, dept } = await seedAccess();
    await Staff.create({ name: "Owner", email: "owner@zevora.in", password: "password123", role: roles[ROLES.SUPER_ADMIN]._id, department: dept._id });
    const cookie = await loginAs("owner@zevora.in", "password123");
    const res = await request(app).get("/api/v1/admin/staff").set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("unauthenticated requests are rejected", async () => {
    const res = await request(app).get("/api/v1/cart");
    expect(res.status).toBe(401);
  });

  it("deactivated staff cannot login", async () => {
    const { roles, dept } = await seedAccess();
    await Staff.create({ name: "Off Staff", email: "offstaff@zevora.in", password: "password123", role: roles[ROLES.DESIGN_STAFF]._id, department: dept._id, isActive: false });
    const res = await request(app).post("/api/v1/auth/login").send({ email: "offstaff@zevora.in", password: "password123" });
    expect(res.status).toBe(403);
  });
});
