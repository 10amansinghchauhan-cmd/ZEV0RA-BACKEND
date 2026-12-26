const Design = require("../models/Design");
const Product = require("../models/Product");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const cloudinaryService = require("../services/cloudinaryService");
const { logAudit } = require("../services/auditService");
const { notifyUser } = require("../services/notificationService");
const config = require("../config/env");

/**
 * Custom Design Studio backend.
 * - Editor config stored as structured JSON (front/back/sleeve).
 * - Artwork uploaded to Cloudinary with type/size validation (multer).
 * - Customization charge is computed SERVER-SIDE from design sides.
 * - Only design staff can approve/reject; customers can only edit drafts.
 */

const computeCharge = (design) => {
  const sides = [design.frontPreview, design.backPreview, design.sleevePreview].filter(Boolean).length || 1;
  return config.pricing.customPrintChargePerSide * sides;
};

// POST /designs — save design
const saveDesign = asyncHandler(async (req, res) => {
  const data = req.validated.body;
  const product = await Product.findById(data.baseProductId);
  if (!product || !product.isActive) throw new ApiError(400, "Base product is not available");

  const design = await Design.create({
    user: req.user._id,
    baseProduct: data.baseProductId,
    title: data.title,
    editorConfig: data.editorConfig,
    frontPreview: data.frontPreview,
    backPreview: data.backPreview,
    sleevePreview: data.sleevePreview,
    artworkUrls: data.artworkUrls,
    isPublic: data.isPublic,
    status: "draft",
  });
  design.customizationCharge = computeCharge(design);
  await design.save();
  new ApiResponse(201, { design }, "Design saved").send(res);
});

// GET /designs — my designs
const myDesigns = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [designs, total] = await Promise.all([
    Design.find({ user: req.user._id }).populate("baseProduct", "name price images").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Design.countDocuments({ user: req.user._id }),
  ]);
  new ApiResponse(200, { designs }, "My designs", buildMeta(total, page, limit)).send(res);
});

// GET /designs/:id — owner or staff
const getDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id).populate("baseProduct", "name price images");
  if (!design) throw new ApiError(404, "Design not found");
  if (req.user && String(design.user) !== String(req.user._id)) throw new ApiError(403, "Not your design");
  new ApiResponse(200, { design }, "Design").send(res);
});

// PUT /designs/:id — owner edits draft/rejected designs only
const updateDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) throw new ApiError(404, "Design not found");
  if (String(design.user) !== String(req.user._id)) throw new ApiError(403, "Not your design");
  if (!["draft", "rejected"].includes(design.status)) {
    throw new ApiError(400, "Design cannot be edited in its current status");
  }
  Object.assign(design, req.validated.body);
  design.customizationCharge = computeCharge(design);
  await design.save();
  new ApiResponse(200, { design }, "Design updated").send(res);
});

// DELETE /designs/:id — owner deletes draft designs
const deleteDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) throw new ApiError(404, "Design not found");
  if (String(design.user) !== String(req.user._id)) throw new ApiError(403, "Not your design");
  if (design.status !== "draft") throw new ApiError(400, "Only draft designs can be deleted");
  await design.deleteOne();
  new ApiResponse(200, {}, "Design deleted").send(res);
});

// POST /designs/:id/submit — submit for design review
const submitDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) throw new ApiError(404, "Design not found");
  if (String(design.user) !== String(req.user._id)) throw new ApiError(403, "Not your design");
  if (design.status !== "draft" && design.status !== "rejected") throw new ApiError(400, "Design is not submittable");
  design.status = "submitted";
  await design.save();
  new ApiResponse(200, { design }, "Design submitted for review").send(res);
});

// POST /designs/upload — artwork upload (validated, Cloudinary)
const uploadArtwork = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No file uploaded");
  const uploaded = await cloudinaryService.uploadBuffer(req.file.buffer, { folder: "zevora/design-artwork" });
  new ApiResponse(201, { url: uploaded.secure_url, publicId: uploaded.public_id }, "Artwork uploaded").send(res);
});

// GET /designs/admin/queue — staff: design:review
const reviewQueue = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { status: req.query.status || "submitted" };
  const [designs, total] = await Promise.all([
    Design.find(filter).populate("user", "name email").populate("baseProduct", "name price").sort({ createdAt: 1 }).skip(skip).limit(limit),
    Design.countDocuments(filter),
  ]);
  new ApiResponse(200, { designs }, "Review queue", buildMeta(total, page, limit)).send(res);
});

// POST /designs/:id/review — staff: design:review (approve/reject/production-ready)
const reviewDesign = asyncHandler(async (req, res) => {
  const { status, note } = req.validated.body;
  const design = await Design.findById(req.params.id);
  if (!design) throw new ApiError(404, "Design not found");
  if (!["submitted", "under-review", "approved"].includes(design.status)) {
    throw new ApiError(400, `Design cannot be reviewed from status "${design.status}"`);
  }
  design.status = status;
  design.reviewNote = note || "";
  design.reviewedBy = req.staff._id;
  design.reviewedAt = new Date();
  await design.save();

  await notifyUser(design.user, "design.review", "Design review update", `Your design "${design.title}" was ${status}.`, "/account/designs");
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "design.review", entity: "Design", entityId: design._id, details: { status, note }, req });
  new ApiResponse(200, { design }, "Design reviewed").send(res);
});

// GET /designs/community — public designs (community feed)
const communityDesigns = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const sort = req.query.sort === "trending" ? { likes: -1 } : { createdAt: -1 };
  const [designs, total] = await Promise.all([
    Design.find({ isPublic: true, status: { $in: ["approved", "production-ready"] } })
      .populate("user", "name").populate("baseProduct", "name price images")
      .sort(sort).skip(skip).limit(limit),
    Design.countDocuments({ isPublic: true, status: { $in: ["approved", "production-ready"] } }),
  ]);
  new ApiResponse(200, { designs }, "Community designs", buildMeta(total, page, limit)).send(res);
});

// POST /designs/:id/like
const likeDesign = asyncHandler(async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) throw new ApiError(404, "Design not found");
  design.likes += 1;
  await design.save();
  new ApiResponse(200, { likes: design.likes }, "Liked").send(res);
});

module.exports = {
  saveDesign, myDesigns, getDesign, updateDesign, deleteDesign,
  submitDesign, uploadArtwork, reviewQueue, reviewDesign, communityDesigns, likeDesign,
};
