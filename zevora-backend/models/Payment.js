const mongoose = require("mongoose");
const { PAYMENT_STATUS } = require("../utils/constants");

/**
 * Payment transaction record (Razorpay). One record per payment attempt.
 * razorpayPaymentId is unique → duplicate webhook/verify calls are no-ops.
 * Card numbers / CVV are NEVER stored — Razorpay handles PCI scope.
 */
const paymentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    razorpayOrderId: { type: String, required: true, index: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true, index: true },
    razorpaySignature: { type: String, default: "" },
    amount: { type: Number, required: true, min: 0 }, // in INR (major units)
    amountPaise: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "INR" },
    method: { type: String, default: "" }, // upi / card / netbanking / wallet
    status: { type: String, enum: PAYMENT_STATUS, default: "pending" },
    // Idempotency: processed Razorpay webhook event ids
    processedEvents: [{ type: String }],
    failureReason: { type: String, default: "" },
    refundedAmount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

paymentSchema.index({ order: 1, createdAt: -1 });

module.exports = mongoose.model("Payment", paymentSchema);
