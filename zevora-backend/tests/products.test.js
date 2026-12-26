require("./setup");
const request = require("supertest");
const app = require("../app");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Staff = require("../models/Staff");
const Role = require("../models/Role");
const Department = require("../models/Department");
const { ROLES, ROLE_PERMISSIONS } = require("../utils/constants");

const adminCookie = async () => {
  const role = await Role.create({ name: ROLES.SUPER_ADMIN, label: "Super Admin", permissions: ROLE_PERMISSIONS[ROLES.SUPER_ADMIN] });
  const dept = await Department.create({ name: "Management" });
  await Staff.create({ name: "Owner", email: "owner@zevora.in", password: "password123", role: role._id, department: dept._id });
  const res = await request(app).post("/api/v1/auth/login").send({ email: "owner@zevora.in", password: "password123" });
  return (res.headers["set-cookie"] || []).map((c) => c.split(";")[0]).join("; ");
};

describe("Products API", () => {
  it("lists products with pagination meta", async () => {
    const cat = await Category.create({ name: "Hoodies" });
    await Product.create({ name: "Test Hoodie", category: cat._id, price: 1999, stockQuantity: 10, sizes: ["M", "L"] });
    const res = await request(app).get("/api/v1/products");
    expect(res.status).toBe(200);
    expect(res.body.data.products).toHaveLength(1);
    expect(res.body.meta.total).toBe(1);
  });

  it("filters by category and price", async () => {
    const cat = await Category.create({ name: "Caps" });
    await Product.create({ name: "Cap A", category: cat._id, price: 499, stockQuantity: 5 });
    await Product.create({ name: "Cap B", category: cat._id, price: 2999, stockQuantity: 5 });
    const res = await request(app).get(`/api/v1/products?category=${cat._id}&maxPrice=1000`);
    expect(res.body.data.products).toHaveLength(1);
    expect(res.body.data.products[0].name).toBe("Cap A");
  });

  it("gets product by slug", async () => {
    const cat = await Category.create({ name: "Tees" });
    await Product.create({ name: "Slug Tee", category: cat._id, price: 999, stockQuantity: 5 });
    const res = await request(app).get("/api/v1/products/slug-tee");
    expect(res.status).toBe(200);
    expect(res.body.data.product.name).toBe("Slug Tee");
  });

  it("staff can create a product", async () => {
    const cookie = await adminCookie();
    const cat = await Category.create({ name: "Hoodies" });
    const res = await request(app)
      .post("/api/v1/products")
      .set("Cookie", cookie)
      .send({ name: "Admin Tee", category: String(cat._id), price: 1299, stockQuantity: 20, sizes: ["M", "L"] });
    expect(res.status).toBe(201);
    expect(res.body.data.product.slug).toBe("admin-tee");
  });

  it("validates product payload", async () => {
    const cookie = await adminCookie();
    const res = await request(app)
      .post("/api/v1/products")
      .set("Cookie", cookie)
      .send({ name: "X", price: -5 });
    expect(res.status).toBe(400);
  });
});
