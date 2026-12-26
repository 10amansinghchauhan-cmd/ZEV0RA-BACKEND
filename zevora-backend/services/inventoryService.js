const Product = require("../models/Product");
const { RawMaterial, StockMovement } = require("../models/Inventory");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");

/**
 * Inventory operations with atomic stock updates to prevent overselling.
 * Decrement uses a conditional $inc guarded by stockQuantity >= qty,
 * so concurrent checkouts can never drive stock negative.
 */

const decrementStock = async (productId, qty, { reason = "order", reference = "", performedBy = null } = {}) => {
  const updated = await Product.findOneAndUpdate(
    { _id: productId, stockQuantity: { $gte: qty } },
    { $inc: { stockQuantity: -qty, soldCount: qty } },
    { new: true }
  );
  if (!updated) {
    const product = await Product.findById(productId).select("name stockQuantity");
    throw new ApiError(400, `Insufficient stock for ${product?.name || "item"} (available: ${product?.stockQuantity ?? 0})`);
  }
  await StockMovement.create({
    itemType: "product", itemId: productId, itemName: updated.name,
    direction: "out", quantity: qty, reason, reference, performedBy,
  });
  return updated;
};

const incrementStock = async (productId, qty, { reason = "restock", reference = "", performedBy = null } = {}) => {
  const updated = await Product.findByIdAndUpdate(
    productId,
    { $inc: { stockQuantity: qty } },
    { new: true }
  );
  if (!updated) throw new ApiError(404, "Product not found");
  await StockMovement.create({
    itemType: "product", itemId: productId, itemName: updated.name,
    direction: "in", quantity: qty, reason, reference, performedBy,
  });
  return updated;
};

const adjustRawMaterial = async (id, qty, { reason = "adjustment", performedBy = null } = {}) => {
  const material = await RawMaterial.findById(id);
  if (!material) throw new ApiError(404, "Raw material not found");
  const direction = qty >= 0 ? "in" : "out";
  const next = material.quantity + qty;
  if (next < 0) throw new ApiError(400, `Insufficient raw material: ${material.name}`);
  material.quantity = next;
  await material.save();
  await StockMovement.create({
    itemType: "raw-material", itemId: id, itemName: material.name,
    direction, quantity: Math.abs(qty), reason, performedBy,
  });
  return material;
};

const getLowStock = async () => {
  const threshold = config.pricing.lowStockThreshold;
  const [products, materials] = await Promise.all([
    Product.find({ isActive: true, stockQuantity: { $lte: threshold } }).select("name sku stockQuantity").lean(),
    RawMaterial.find({ isActive: true, quantity: { $lte: threshold } }).select("name sku quantity reorderLevel").lean(),
  ]);
  return { threshold, products, materials };
};

module.exports = { decrementStock, incrementStock, adjustRawMaterial, getLowStock };
