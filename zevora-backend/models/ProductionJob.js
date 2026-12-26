const mongoose = require("mongoose");
const { PRODUCTION_STATUS } = require("../utils/constants");

/**
 * Production job — one per order item (or per design batch).
 * Tracks printing → quality check → completion with staff assignment.
 */
const productionJobSchema = new mongoose.Schema(
  {
    jobId: { type: String, unique: true, required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    design: { type: mongoose.Schema.Types.ObjectId, ref: "Design", default: null },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    quantity: { type: Number, default: 1, min: 1 },
    status: { type: String, enum: PRODUCTION_STATUS, default: "queued" },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    department: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null },
    printFileUrl: { type: String, default: "" }, // production-ready file
    progress: { type: Number, default: 0, min: 0, max: 100 },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

productionJobSchema.index({ order: 1 });
productionJobSchema.index({ status: 1, assignedTo: 1 });

module.exports = mongoose.model("ProductionJob", productionJobSchema);
