const mongoose = require("mongoose");

const refundSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment", default: null },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    reason: { type: String, default: "" },
    status: { type: String, enum: ["requested", "approved", "rejected", "processed", "failed"], default: "requested" },
    razorpayRefundId: { type: String, default: "" },
    requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

refundSchema.index({ order: 1, status: 1 });

module.exports = mongoose.model("Refund", refundSchema);
