const mongoose = require("mongoose");
const { ORDER_STATUS, PAYMENT_STATUS, PAYMENT_METHODS } = require("../utils/constants");

/**
 * Order with a full price snapshot per item — historical orders never
 * change when product prices change later.
 */
const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    design: { type: mongoose.Schema.Types.ObjectId, ref: "Design", default: null },
    name: { type: String, required: true }, // snapshot
    sku: { type: String, default: "" }, // snapshot
    size: { type: String, default: "M" },
    color: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 }, // snapshot
    customizationCharge: { type: Number, default: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
    isCustom: { type: Boolean, default: false },
  },
  { _id: false }
);

const addressSnapshotSchema = new mongoose.Schema(
  {
    name: String, phone: String, line1: String, line2: String,
    city: String, state: String, pinCode: String, country: String,
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: "" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, unique: true, required: true }, // human id e.g. ZV-88412
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [orderItemSchema],
    shippingAddress: { type: addressSnapshotSchema, required: true },
    deliveryOption: { type: String, enum: ["standard", "express"], default: "standard" },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: "Coupon", default: null },
    couponCode: { type: String, default: "" },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "upi" },
    paymentStatus: { type: String, enum: PAYMENT_STATUS, default: "pending" },
    orderStatus: { type: String, enum: ORDER_STATUS, default: "placed" },
    trackingId: { type: String, default: "" },
    courier: { type: String, default: "" },
    timeline: [timelineSchema],
    rewardPointsEarned: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, paymentStatus: 1 });
orderSchema.index({ trackingId: 1 });

module.exports = mongoose.model("Order", orderSchema);
