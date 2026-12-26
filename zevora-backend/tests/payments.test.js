require("./setup");
const crypto = require("crypto");
const request = require("supertest");
const app = require("../app");
const razorpayService = require("../services/razorpayService");

describe("Razorpay signature verification (never trust frontend)", () => {
  it("accepts a valid HMAC signature", () => {
    const orderId = "order_123";
    const paymentId = "pay_456";
    const signature = crypto.createHmac("sha256", "test-secret-key").update(`${orderId}|${paymentId}`).digest("hex");
    expect(razorpayService.verifyPaymentSignature({ razorpayOrderId: orderId, razorpayPaymentId: paymentId, razorpaySignature: signature })).toBe(true);
  });

  it("rejects a tampered signature", () => {
    expect(razorpayService.verifyPaymentSignature({ razorpayOrderId: "order_123", razorpayPaymentId: "pay_456", razorpaySignature: "deadbeef" })).toBe(false);
  });

  it("rejects missing fields", () => {
    expect(razorpayService.verifyPaymentSignature({ razorpayOrderId: "", razorpayPaymentId: "", razorpaySignature: "" })).toBe(false);
  });

  it("verifies webhook signatures over raw body", () => {
    const body = Buffer.from(JSON.stringify({ event: "payment.captured" }));
    const signature = crypto.createHmac("sha256", "test-webhook-secret").update(body).digest("hex");
    expect(razorpayService.verifyWebhookSignature(body, signature)).toBe(true);
    expect(razorpayService.verifyWebhookSignature(body, "tampered")).toBe(false);
  });

  it("webhook endpoint rejects bad signatures", async () => {
    // Send a Buffer so supertest does not override Content-Type to urlencoded
    const raw = Buffer.from(JSON.stringify({ event: "payment.captured" }));
    const res = await request(app)
      .post("/api/v1/payments/webhook")
      .set("Content-Type", "application/json")
      .set("x-razorpay-signature", "invalid")
      .send(raw);
    expect(res.status).toBe(400);
  });
});
