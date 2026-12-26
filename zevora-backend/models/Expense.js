const mongoose = require("mongoose");

/**
 * Business expense record — keeps finance honest: revenue ≠ profit.
 * Profit = revenue − COGS − expenses (see analytics controller).
 */
const expenseSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ["production", "packaging", "shipping", "staff", "marketing", "operations", "other"],
      required: true,
    },
    description: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, default: Date.now },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    receiptUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

expenseSchema.index({ category: 1, date: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
