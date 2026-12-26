const Product = require("../models/Product");
const Category = require("../models/Category");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const cloudinaryService = require("../services/cloudinaryService");
const inventoryService = require("../services/inventoryService");
const { logAudit } = require("../services/auditService");

const SORT_MAP = {
  newest: { createdAt: -1 },
  popular: { soldCount: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  rating: { rating: -1 },
};

const buildFilter = (query) => {
  const filter = { isActive: true };
  if (query.category) filter.category = query.category;
  if (query.type) filter.type = query.type;
  if (query.size) filter.sizes = query.size;
  if (query.color) filter.colors = query.color;
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = parseFloat(query.minPrice);
    if (query.maxPrice) filter.price.$lte = parseFloat(query.maxPrice);
  }
  if (query.search) {
    filter.$text = { $search: query.search };
  }
  if (query.featured === "true") filter.isFeatured = true;
  if (query.bestseller === "true") filter.isBestseller = true;
  if (query.new === "true") filter.isNewArrival = true;
  return filter;
};

// GET /products — public listing with filters/search/sort/pagination
const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = buildFilter(req.query);
  const sort = SORT_MAP[req.query.sort] || SORT_MAP.newest;
  const [products, total] = await Promise.all([
    Product.find(filter).populate("category", "name slug").sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  new ApiResponse(200, { products }, "Products", buildMeta(total, page, limit)).send(res);
});

// GET /products/featured | /bestsellers | /new-arrivals
const featured = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true, isFeatured: true }).populate("category", "name slug").sort({ soldCount: -1 }).limit(12);
  new ApiResponse(200, { products }, "Featured products").send(res);
});
const bestsellers = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true }).populate("category", "name slug").sort({ soldCount: -1 }).limit(12);
  new ApiResponse(200, { products }, "Bestsellers").send(res);
});
const newArrivals = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true }).populate("category", "name slug").sort({ createdAt: -1 }).limit(12);
  new ApiResponse(200, { products }, "New arrivals").send(res);
});

// GET /products/:idOrSlug
const getProduct = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const product = await Product.findOne({
    $or: [{ slug: idOrSlug }, ...(idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: idOrSlug }] : [])],
    isActive: true,
  }).populate("category", "name slug");
  if (!product) throw new ApiError(404, "Product not found");
  new ApiResponse(200, { product }, "Product").send(res);
});

// POST /products — staff: product:create
const createProduct = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  const category = await Category.findById(data.category);
  if (!category) throw new ApiError(400, "Category not found");

  // Upload images to Cloudinary if files provided
  if (req.files && req.files.length) {
    const uploaded = await Promise.all(req.files.map((f) => cloudinaryService.uploadBuffer(f.buffer, { folder: "zevora/products" })));
    data.images = uploaded.map((u) => u.secure_url);
  }

  const product = await Product.create(data);
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "product.create", entity: "Product", entityId: product._id, req });
  new ApiResponse(201, { product }, "Product created").send(res);
});

// PUT /products/:id — staff: product:update
const updateProduct = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  if (req.files && req.files.length) {
    const uploaded = await Promise.all(req.files.map((f) => cloudinaryService.uploadBuffer(f.buffer, { folder: "zevora/products" })));
    data.images = [...(data.images || []), ...uploaded.map((u) => u.secure_url)];
  }
  const product = await Product.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
  if (!product) throw new ApiError(404, "Product not found");
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "product.update", entity: "Product", entityId: product._id, details: data, req });
  new ApiResponse(200, { product }, "Product updated").send(res);
});

// DELETE /products/:id — staff: product:delete
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");
  await product.deleteOne();
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "product.delete", entity: "Product", entityId: product._id, req });
  new ApiResponse(200, {}, "Product deleted").send(res);
});

// PATCH /products/:id/stock — staff: inventory:manage
const adjustStock = asyncHandler(async (req, res) => {
  const { quantity, reason } = req.validated.body;
  const product = await inventoryService.incrementStock(req.params.id, quantity, {
    reason, performedBy: req.staff._id,
  });
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "inventory.stock-in", entity: "Product", entityId: product._id, details: { quantity, reason }, req });
  new ApiResponse(200, { product }, "Stock updated").send(res);
});

module.exports = {
  listProducts, featured, bestsellers, newArrivals,
  getProduct, createProduct, updateProduct, deleteProduct, adjustStock,
};
