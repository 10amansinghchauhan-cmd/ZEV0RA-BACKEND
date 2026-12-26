const crypto = require("crypto");
const Razorpay = require("razorpay");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");

/**
 * Razorpay integration.
 * SECURITY: payment success is NEVER trusted from the frontend.
 * Every payment is verified server-side via HMAC signature comparison,
 * and webhooks are verified against the raw request body.
 */
let client = null;
const getClient = () => {
  if (!config.razorpay.keyId || !config.razorpay.keySecret) {
    throw new ApiError(503, "Razorpay is not configured");
  }
  if (!client) {
    client = new Razorpay({ key_id: config.razorpay.keyId, key_secret: config.razorpay.keySecret });
  }
  return client;
};

/** Create a Razorpay order (amount in paise). */
const createRazorpayOrder = async ({ amount, receipt, notes = {} }) => {
  const rzp = getClient();
  return rzp.orders.create({
    amount: Math.round(amount * 100),
    currency: config.razorpay.currency,
    receipt,
    notes,
    payment_capture: true,
  });
};

/** Verify checkout signature: HMAC_SHA256(order_id|payment_id, key_secret). */
const verifyPaymentSignature = ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) return false;
  const expected = crypto
    .createHmac("sha256", config.razorpay.keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(razorpaySignature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

/** Verify webhook signature over the RAW body. */
const verifyWebhookSignature = (rawBody, signature) => {
  if (!rawBody || !signature || !config.razorpay.webhookSecret) return false;
  const expected = crypto
    .createHmac("sha256", config.razorpay.webhookSecret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

/** Fetch payment details from Razorpay (source of truth for status/amount). */
const fetchPayment = async (paymentId) => getClient().payments.fetch(paymentId);

/** Initiate a refund via Razorpay. */
const initiateRefund = async (paymentId, amount) => {
  const rzp = getClient();
  return rzp.payments.refund(paymentId, { amount: Math.round(amount * 100) });
};

module.exports = {
  createRazorpayOrder, verifyPaymentSignature, verifyWebhookSignature,
  fetchPayment, initiateRefund, getClient,
};
