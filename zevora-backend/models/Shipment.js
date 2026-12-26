const mongoose = require("mongoose");
const { SHIPMENT_STATUS } = require("../utils/constants");

/**
 * Shipment record — courier-agnostic, ready for future courier API integration.
 */
const shipmentSchema = new mongoose.Schema(
  {
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    courier: { type: String, default: "ZEVORA Express" },
    trackingId: { type: String, unique: true, required: true },
    status: { type: String, enum: SHIPMENT_STATUS, default: "pending" },
    dispatchedAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    shippingCharge: { type: Number, default: 0, min: 0 },
    labelUrl: { type: String, default: "" },
    trackingHistory: [
      {
        status: String,
        location: String,
        note: String,
        at: { type: Date, default: Date.now },
      },
    ],
    handledBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
  },
  { timestamps: true }
);

shipmentSchema.index({ status: 1 });

module.exports = mongoose.model("Shipment", shipmentSchema);
