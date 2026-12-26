const Product = require("../models/Product");
const { RawMaterial, StockMovement } = require("../models/Inventory");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const inventoryService = require("../services/inventoryService");
const { logAudit } = require("../services/auditService");

// GET /inventory — product stock overview (staff)
const getStockOverview = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [products, total] = await Promise.all([
    Product.find().select("name sku stockQuantity soldCount").sort({ stockQuantity: 1 }).skip(skip).limit(limit),
    Product.countDocuments(),
  ]);
  new ApiResponse(200, { products }, "Stock overview", buildMeta(total, page, limit)).send(res);
});

// GET /inventory/low-stock
const getLowStock = asyncHandler(async (req, res) => {
  const data = await inventoryService.getLowStock();
  new ApiResponse(200, data, "Low stock report").send(res);
});

// GET /inventory/raw-materials
const listRawMaterials = asyncHandler(async (req, res) => {
  const materials = await RawMaterial.find().sort({ name: 1 });
  new ApiResponse(200, { materials }, "Raw materials").send(res);
});

// POST /inventory/raw-materials — staff: inventory:manage
const createRawMaterial = asyncHandler(async (req, res) => {
  const material = await RawMaterial.create(req.validated.body);
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "inventory.raw-material.create", entity: "RawMaterial", entityId: material._id, req });
  new ApiResponse(201, { material }, "Raw material created").send(res);
});

// PATCH /inventory/raw-materials/:id — adjust quantity
const adjustRawMaterial = asyncHandler(async (req, res) => {
  const { quantity, reason } = req.body;
  if (typeof quantity !== "number") throw new ApiError(400, "quantity (number) is required");
  const material = await inventoryService.adjustRawMaterial(req.params.id, quantity, { reason: reason || "adjustment", performedBy: req.staff._id });
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "inventory.raw-material.adjust", entity: "RawMaterial", entityId: material._id, details: { quantity, reason }, req });
  new ApiResponse(200, { material }, "Raw material adjusted").send(res);
});

// GET /inventory/movements — stock ledger
const listMovements = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.itemType) filter.itemType = req.query.itemType;
  if (req.query.direction) filter.direction = req.query.direction;
  const [movements, total] = await Promise.all([
    StockMovement.find(filter).populate("performedBy", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),
    StockMovement.countDocuments(filter),
  ]);
  new ApiResponse(200, { movements }, "Stock movements", buildMeta(total, page, limit)).send(res);
});

module.exports = {
  getStockOverview, getLowStock, listRawMaterials,
  createRawMaterial, adjustRawMaterial, listMovements,
};
