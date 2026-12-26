const mongoose = require("mongoose");
const { COUPON_TYPES } = require("../utils/constants");

/**
 * Discount coupon. Eligibility + discount math are ALWAYS computed
 * server-side (services/marketingService via controller validation).
 */
const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: COUPON_TYPES, required: true },
    value: { type: Number, required: true, min: 0 }, // % or flat INR
    maxDiscount: { type: Number, default: null }, // cap for percentage coupons
    minOrderValue: { type: Number, default: 0 },
    usageLimit: { type: Number, default: null }, // total redemptions
    usedCount: { type: Number, default: 0 },
    perUserLimit: { type: Number, default: 1 },
    validFrom: { type: Date, default: Date.now },
    validUntil: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);


module.exports = mongoose.model("Coupon", couponSchema);
