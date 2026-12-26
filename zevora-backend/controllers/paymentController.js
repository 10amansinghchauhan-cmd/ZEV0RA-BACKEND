const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Refund = require("../models/Refund");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const razorpayService = require("../services/razorpayService");
const orderService = require("../services/orderService");
const { logAudit } = require("../services/auditService");
const { notifyUser, emailService } = require("../services/notificationService");
const config = require("../config/env");

/**
 * Razorpay payments.
 * - create-order: builds a Razorpay order for an existing ZEVORA order.
 * - verify: signature check server-side. Frontend success is NEVER trusted.
 * - webhook: raw-body signature check + idempotent event processing.
 * - Idempotency: razorpayPaymentId is unique; processedEvents prevents replays.
 */

const markPaid = async (payment, razorpayPayment) => {
  payment.status = "paid";
  payment.method = razorpayPayment?.method || payment.method;
  payment.razorpayPaymentId = razorpayPayment?.id || payment.razorpayPaymentId;
  await payment.save();

  const order = await Order.findById(payment.order);
  if (order && order.paymentStatus !== "paid") {
    order.paymentStatus = "paid";
    if (order.orderStatus === "placed") {
      order.orderStatus = "payment-verified";
      order.timeline.push({ status: "payment-verified", note: "Payment verified", at: new Date() });
    }
    await order.save();
    const user = await order.populate("user", "name email");
    await notifyUser(order.user._id, "payment.success", "Payment received", `Payment for ${order.orderId} confirmed.`, "/track");
    if (user.user?.email) await emailService.paymentConfirmation(user.user, order);
  }
};

// POST /payments/create-order
const createPaymentOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  if (!orderId) throw new ApiError(400, "orderId is required");
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  if (order.paymentStatus === "paid") throw new ApiError(400, "Order is already paid");
  if (order.paymentMethod === "cod") throw new ApiError(400, "COD orders do not need online payment");

  const rzpOrder = await razorpayService.createRazorpayOrder({
    amount: order.total,
    receipt: order.orderId,
    notes: { orderId: order.orderId, userId: String(order.user) },
  });

  const payment = await Payment.create({
    order: order._id,
    razorpayOrderId: rzpOrder.id,
    amount: order.total,
    amountPaise: Math.round(order.total * 100),
    currency: config.razorpay.currency,
    status: "pending",
  });

  new ApiResponse(200, {
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: config.razorpay.keyId,
    paymentId: payment._id,
    orderId: order.orderId,
  }, "Razorpay order created").send(res);
});

// POST /payments/verify
const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

  const valid = razorpayService.verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature });
  if (!valid) throw new ApiError(400, "Payment signature verification failed");

  // Idempotency — already processed?
  const existing = await Payment.findOne({ razorpayPaymentId });
  if (existing && existing.status === "paid") {
    return new ApiResponse(200, { payment: existing }, "Payment already verified").send(res);
  }

  const payment = await Payment.findOne({ razorpayOrderId });
  if (!payment) throw new ApiError(404, "Payment record not found");

  // Cross-check with Razorpay (source of truth for amount/status)
  const rzpPayment = await razorpayService.fetchPayment(razorpayPaymentId);
  if (rzpPayment.status !== "captured" && rzpPayment.status !== "authorized") {
    payment.status = "failed";
    payment.failureReason = `Razorpay status: ${rzpPayment.status}`;
    await payment.save();
    throw new ApiError(400, "Payment was not captured by Razorpay");
  }
  if (Number(rzpPayment.amount) !== payment.amountPaise) {
    throw new ApiError(400, "Payment amount mismatch");
  }

  payment.razorpayPaymentId = razorpayPaymentId;
  payment.razorpaySignature = razorpaySignature;
  await markPaid(payment, rzpPayment);

  new ApiResponse(200, { payment }, "Payment verified").send(res);
});

// POST /payments/webhook — raw body, signature-verified, idempotent
const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];
  const rawBody = req.body; // Buffer (express.raw mounted in app.js)
  if (!razorpayService.verifyWebhookSignature(rawBody, signature)) {
    return res.status(400).json({ success: false, message: "Invalid webhook signature" });
  }

  let event;
  try { event = JSON.parse(rawBody.toString()); } catch { return res.status(400).json({ success: false, message: "Invalid payload" }); }

  const eventId = event.id;
  const entity = event.payload?.payment?.entity || event.payload?.refund?.entity;

  if (event.event === "payment.captured" || event.event === "payment.authorized") {
    const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
    if (payment && !payment.processedEvents.includes(eventId)) {
      payment.processedEvents.push(eventId);
      payment.razorpayPaymentId = entity.id;
      await markPaid(payment, entity);
    }
  } else if (event.event === "payment.failed") {
    const payment = await Payment.findOne({ razorpayOrderId: entity.order_id });
    if (payment && !payment.processedEvents.includes(eventId)) {
      payment.processedEvents.push(eventId);
      payment.status = "failed";
      payment.failureReason = entity.error_description || "Payment failed";
      await payment.save();
    }
  } else if (event.event === "refund.processed" || event.event === "refund.created") {
    const refund = await Refund.findOne({ razorpayRefundId: entity.id });
    if (refund && refund.status !== "processed") {
      refund.status = "processed";
      await refund.save();
      const payment = await Payment.findById(refund.payment);
      if (payment) {
        payment.refundedAmount += refund.amount;
        payment.status = payment.refundedAmount >= payment.amount ? "refunded" : "partially-refunded";
        await payment.save();
      }
    }
  }

  return res.status(200).json({ success: true, received: true });
});

// GET /payments/:orderId — payment status for an order
const getPaymentStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (req.user && String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  const payments = await Payment.find({ order: order._id }).sort({ createdAt: -1 });
  new ApiResponse(200, { payments, paymentStatus: order.paymentStatus }, "Payment status").send(res);
});

// POST /payments/refund — staff: refund:process
const processRefund = asyncHandler(async (req, res) => {
  const { orderId, amount, reason } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (order.paymentStatus !== "paid") throw new ApiError(400, "Only paid orders can be refunded");

  const payment = await Payment.findOne({ order: order._id, status: "paid" }).sort({ createdAt: -1 });
  if (!payment || !payment.razorpayPaymentId) throw new ApiError(400, "No captured payment found");

  const refundAmount = amount || payment.amount - payment.refundedAmount;
  if (refundAmount <= 0 || refundAmount > payment.amount - payment.refundedAmount) {
    throw new ApiError(400, "Invalid refund amount");
  }

  const rzpRefund = await razorpayService.initiateRefund(payment.razorpayPaymentId, refundAmount);
  const refund = await Refund.create({
    order: order._id, payment: payment._id, user: order.user,
    amount: refundAmount, reason: reason || "", status: "processed",
    razorpayRefundId: rzpRefund.id, processedBy: req.staff._id,
  });

  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "payment.refund", entity: "Order", entityId: order._id, details: { amount: refundAmount, razorpayRefundId: rzpRefund.id }, req });
  new ApiResponse(200, { refund }, "Refund initiated").send(res);
});

// GET /payments — admin list
const listPayments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const [payments, total] = await Promise.all([
    Payment.find(filter).populate("order", "orderId total").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Payment.countDocuments(filter),
  ]);
  new ApiResponse(200, { payments }, "Payments", buildMeta(total, page, limit)).send(res);
});

module.exports = { createPaymentOrder, verifyPayment, webhook, getPaymentStatus, processRefund, listPayments };
