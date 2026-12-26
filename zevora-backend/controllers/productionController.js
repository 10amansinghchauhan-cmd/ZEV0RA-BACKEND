const ProductionJob = require("../models/ProductionJob");
const QualityCheck = require("../models/QualityCheck");
const Order = require("../models/Order");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const orderService = require("../services/orderService");
const { logAudit } = require("../services/auditService");
const { notifyStaff } = require("../services/notificationService");
const { PRODUCTION_STATUS } = require("../utils/constants");

const generateJobId = () => `PJ-${Date.now().toString(36).toUpperCase()}`;

// POST /production/jobs — create jobs from an order (staff: production:manage)
const createJobs = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");

  const jobs = [];
  for (const item of order.items) {
    const job = await ProductionJob.create({
      jobId: generateJobId(),
      order: order._id,
      design: item.design || null,
      product: item.product || null,
      quantity: item.quantity,
      status: "queued",
      department: req.body.departmentId || null,
    });
    jobs.push(job);
  }
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "production.jobs.create", entity: "Order", entityId: order._id, details: { jobs: jobs.length }, req });
  new ApiResponse(201, { jobs }, "Production jobs created").send(res);
});

// GET /production/jobs
const listJobs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
  const [jobs, total] = await Promise.all([
    ProductionJob.find(filter).populate("order", "orderId").populate("assignedTo", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),
    ProductionJob.countDocuments(filter),
  ]);
  new ApiResponse(200, { jobs }, "Production jobs", buildMeta(total, page, limit)).send(res);
});

// GET /production/jobs/:id
const getJob = asyncHandler(async (req, res) => {
  const job = await ProductionJob.findById(req.params.id).populate("order").populate("assignedTo", "name");
  if (!job) throw new ApiError(404, "Job not found");
  const checks = await QualityCheck.find({ productionJob: job._id }).populate("inspectedBy", "name").sort({ createdAt: -1 });
  new ApiResponse(200, { job, qualityChecks: checks }, "Job").send(res);
});

// PATCH /production/jobs/:id/status — staff: production:manage
const updateJobStatus = asyncHandler(async (req, res) => {
  const { status, progress, assignedTo, note } = req.body;
  const job = await ProductionJob.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found");
  if (status && !PRODUCTION_STATUS.includes(status)) throw new ApiError(400, "Invalid status");

  if (status) {
    job.status = status;
    if (status === "printing" && !job.startedAt) job.startedAt = new Date();
    if (status === "completed") { job.completedAt = new Date(); job.progress = 100; }
  }
  if (typeof progress === "number") job.progress = Math.min(100, Math.max(0, progress));
  if (assignedTo) {
    job.assignedTo = assignedTo;
    await notifyStaff(assignedTo, "production.assigned", "Production job assigned", `Job ${job.jobId} assigned to you.`, "/admin");
  }
  if (note) job.notes = note;
  await job.save();

  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "production.job.status", entity: "ProductionJob", entityId: job._id, details: { status, progress }, req });
  new ApiResponse(200, { job }, "Job updated").send(res);
});

// POST /production/jobs/:id/quality-check — staff: production:manage
const qualityCheck = asyncHandler(async (req, res) => {
  const { result, defects, photos, note } = req.body;
  if (!["pass", "fail", "rework"].includes(result)) throw new ApiError(400, "result must be pass, fail or rework");
  const job = await ProductionJob.findById(req.params.id);
  if (!job) throw new ApiError(404, "Job not found");

  const check = await QualityCheck.create({
    productionJob: job._id, order: job.order, inspectedBy: req.staff._id,
    result, defects: defects || [], photos: photos || [], note: note || "",
  });

  if (result === "pass") {
    job.status = "completed";
    job.completedAt = new Date();
    job.progress = 100;
    // Advance the parent order to quality-check/packed when all jobs pass
    const openJobs = await ProductionJob.countDocuments({ order: job.order, status: { $nin: ["completed", "rejected"] } });
    const order = await Order.findById(job.order);
    if (order && openJobs === 0 && order.orderStatus === "production") {
      await orderService.updateOrderStatus(order, "quality-check", req.staff._id, "Quality check passed");
    }
  } else if (result === "rework") {
    job.status = "rework";
  } else {
    job.status = "rejected";
  }
  await job.save();

  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "production.quality-check", entity: "ProductionJob", entityId: job._id, details: { result }, req });
  new ApiResponse(201, { check, job }, "Quality check recorded").send(res);
});

module.exports = { createJobs, listJobs, getJob, updateJobStatus, qualityCheck };
