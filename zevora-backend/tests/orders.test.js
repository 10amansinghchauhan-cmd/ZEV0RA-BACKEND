require("./setup");
const request = require("supertest");
const app = require("../app");
const User = require("../models/User");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");

const loginCookie = async () => {
  await User.create({ name: "Buyer", email: "buyer@zevora.in", password: "secret123" });
  const res = await request(app).post("/api/v1/auth/login").send({ email: "buyer@zevora.in", password: "secret123" });
  return (res.headers["set-cookie"] || []).map((c) => c.split(";")[0]).join("; ");
};

const ADDRESS = { name: "Buyer", phone: "9876543210", line1: "221 MG Road", city: "Bengaluru", pinCode: "560001" };

describe("Cart & Orders", () => {
  it("adds to cart with server-side stock validation", async () => {
    const cookie = await loginCookie();
    const cat = await Category.create({ name: "Tees" });
    const product = await Product.create({ name: "Cart Tee", category: cat._id, price: 999, stockQuantity: 3, sizes: ["M"] });

    const ok = await request(app).post("/api/v1/cart/items").set("Cookie", cookie)
      .send({ productId: String(product._id), size: "M", quantity: 2 });
    expect(ok.status).toBe(200);

    const tooMany = await request(app).post("/api/v1/cart/items").set("Cookie", cookie)
      .send({ productId: String(product._id), size: "M", quantity: 5 });
    expect(tooMany.status).toBe(400);
  });

  it("creates an order with price snapshot and decrements stock", async () => {
    const cookie = await loginCookie();
    const cat = await Category.create({ name: "Tees" });
    const product = await Product.create({ name: "Order Tee", category: cat._id, price: 1299, stockQuantity: 10, sizes: ["M"] });

    await request(app).post("/api/v1/cart/items").set("Cookie", cookie)
      .send({ productId: String(product._id), size: "M", quantity: 2 });

    const res = await request(app).post("/api/v1/orders").set("Cookie", cookie)
      .send({ address: ADDRESS, paymentMethod: "cod" });
    expect(res.status).toBe(201);
    expect(res.body.data.order.items[0].unitPrice).toBe(1299);
    expect(res.body.data.order.items[0].lineTotal).toBe(2598);

    const after = await Product.findById(product._id);
    expect(after.stockQuantity).toBe(8);
    expect(after.soldCount).toBe(2);
  });

  it("applies coupon discount server-side", async () => {
    const cookie = await loginCookie();
    const cat = await Category.create({ name: "Tees" });
    const product = await Product.create({ name: "Coupon Tee", category: cat._id, price: 1500, stockQuantity: 10, sizes: ["M"] });
    await Coupon.create({ code: "ZEVORA10", type: "percentage", value: 10, minOrderValue: 999, validUntil: new Date(Date.now() + 86400000) });

    await request(app).post("/api/v1/cart/items").set("Cookie", cookie)
      .send({ productId: String(product._id), size: "M", quantity: 1 });

    const res = await request(app).post("/api/v1/orders").set("Cookie", cookie)
      .send({ address: ADDRESS, couponCode: "ZEVORA10", paymentMethod: "cod" });
    expect(res.status).toBe(201);
    expect(res.body.data.order.discount).toBe(150);
  });

  it("rejects orders when stock is insufficient (no overselling)", async () => {
    const cookie = await loginCookie();
    const cat = await Category.create({ name: "Tees" });
    const product = await Product.create({ name: "Rare Tee", category: cat._id, price: 999, stockQuantity: 1, sizes: ["M"] });

    await request(app).post("/api/v1/cart/items").set("Cookie", cookie)
      .send({ productId: String(product._id), size: "M", quantity: 1 });

    // Drain stock directly to simulate a concurrent purchase
    await Product.updateOne({ _id: product._id }, { stockQuantity: 0 });

    const res = await request(app).post("/api/v1/orders").set("Cookie", cookie)
      .send({ address: ADDRESS, paymentMethod: "cod" });
    expect(res.status).toBe(400);
  });

  it("customer can cancel an order before production and stock is restored", async () => {
    const cookie = await loginCookie();
    const cat = await Category.create({ name: "Tees" });
    const product = await Product.create({ name: "Cancel Tee", category: cat._id, price: 999, stockQuantity: 5, sizes: ["M"] });

    await request(app).post("/api/v1/cart/items").set("Cookie", cookie)
      .send({ productId: String(product._id), size: "M", quantity: 1 });
    const created = await request(app).post("/api/v1/orders").set("Cookie", cookie)
      .send({ address: ADDRESS, paymentMethod: "cod" });
    const orderId = created.body.data.order._id;

    const cancel = await request(app).post(`/api/v1/orders/${orderId}/cancel`).set("Cookie", cookie);
    expect(cancel.status).toBe(200);
    expect(cancel.body.data.order.orderStatus).toBe("cancelled");

    const after = await Product.findById(product._id);
    expect(after.stockQuantity).toBe(5);
  });
});
