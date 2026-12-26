const mongoose = require("mongoose");

/** Quality inspection record linked to a production job. */
const qualityCheckSchema = new mongoose.Schema(
  {
    productionJob: { type: mongoose.Schema.Types.ObjectId, ref: "ProductionJob", required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
    inspectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", required: true },
    result: { type: String, enum: ["pass", "fail", "rework"], required: true },
    defects: [{ type: String }],
    photos: [{ type: String }],
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

qualityCheckSchema.index({ productionJob: 1, createdAt: -1 });

module.exports = mongoose.model("QualityCheck", qualityCheckSchema);
