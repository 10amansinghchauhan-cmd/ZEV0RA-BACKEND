const Category = require("../models/Category");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const cloudinaryService = require("../services/cloudinaryService");
const { logAudit } = require("../services/auditService");

// GET /categories — public
const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
  // Attach product counts
  const counts = await Product.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  const withCounts = categories.map((c) => ({ ...c.toObject(), productCount: countMap[String(c._id)] || 0 }));
  new ApiResponse(200, { categories: withCounts }, "Categories").send(res);
});

// GET /categories/:id
const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");
  new ApiResponse(200, { category }, "Category").send(res);
});

// POST /categories — staff: category:manage
const createCategory = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  if (req.file) {
    const uploaded = await cloudinaryService.uploadBuffer(req.file.buffer, { folder: "zevora/categories" });
    data.image = uploaded.secure_url;
  }
  const category = await Category.create(data);
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "category.create", entity: "Category", entityId: category._id, req });
  new ApiResponse(201, { category }, "Category created").send(res);
});

// PUT /categories/:id — staff: category:manage
const updateCategory = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  if (req.file) {
    const uploaded = await cloudinaryService.uploadBuffer(req.file.buffer, { folder: "zevora/categories" });
    data.image = uploaded.secure_url;
  }
  const category = await Category.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!category) throw new ApiError(404, "Category not found");
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "category.update", entity: "Category", entityId: category._id, req });
  new ApiResponse(200, { category }, "Category updated").send(res);
});

// DELETE /categories/:id — staff: category:manage
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, "Category not found");
  const inUse = await Product.countDocuments({ category: category._id });
  if (inUse > 0) throw new ApiError(400, `Category has ${inUse} product(s). Reassign them first.`);
  await category.deleteOne();
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "category.delete", entity: "Category", entityId: category._id, req });
  new ApiResponse(200, {}, "Category deleted").send(res);
});

module.exports = { listCategories, getCategory, createCategory, updateCategory, deleteCategory };
