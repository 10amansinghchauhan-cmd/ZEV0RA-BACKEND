const mongoose = require("mongoose");

/**
 * Raw-material inventory (cotton rolls, inks, packaging…) + stock movement ledger.
 * Product finished-goods stock lives on Product.stockQuantity; movements here
 * record every stock-in / stock-out for auditability.
 */
const rawMaterialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, unique: true, trim: true },
    unit: { type: String, default: "pcs" }, // pcs / kg / roll / L
    quantity: { type: Number, default: 0, min: 0 },
    reorderLevel: { type: Number, default: 10 },
    costPerUnit: { type: Number, default: 0, min: 0 },
    supplier: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const movementSchema = new mongoose.Schema(
  {
    itemType: { type: String, enum: ["product", "raw-material"], required: true },
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    itemName: { type: String, default: "" },
    direction: { type: String, enum: ["in", "out"], required: true },
    quantity: { type: Number, required: true, min: 1 },
    reason: { type: String, default: "" }, // purchase / order / damage / adjustment
    reference: { type: String, default: "" }, // order id / PO id
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

movementSchema.index({ itemType: 1, itemId: 1, createdAt: -1 });
movementSchema.index({ createdAt: -1 });

const RawMaterial = mongoose.model("RawMaterial", rawMaterialSchema);
const StockMovement = mongoose.model("StockMovement", movementSchema);

module.exports = { RawMaterial, StockMovement };
