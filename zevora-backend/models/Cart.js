const mongoose = require("mongoose");

/**
 * Server-side cart. Prices are ALWAYS re-validated against Product at
 * checkout — the client never dictates what an item costs.
 */
const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    design: { type: mongoose.Schema.Types.ObjectId, ref: "Design", default: null }, // custom design
    size: { type: String, default: "M" },
    color: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    isCustom: { type: Boolean, default: false },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [cartItemSchema],
  },
  { timestamps: true }
);


module.exports = mongoose.model("Cart", cartSchema);
