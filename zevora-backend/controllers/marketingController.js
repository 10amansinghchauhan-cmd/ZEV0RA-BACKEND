const Coupon = require("../models/Coupon");
const { Campaign, NewsletterSubscriber } = require("../models/Campaign");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const orderService = require("../services/orderService");
const { logAudit } = require("../services/auditService");

// POST /marketing/validate-coupon — server-side eligibility check
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) throw new ApiError(400, "Coupon code is required");
  const result = await orderService.computeCouponDiscount(code, Number(subtotal) || 0, req.user?._id);
  new ApiResponse(200, { discount: result.discount, code: result.code }, "Coupon valid").send(res);
});

// GET /marketing/coupons — customer: active coupons
const listCoupons = asyncHandler(async (req, res) => {
  const now = new Date();
  const coupons = await Coupon.find({ isActive: true, validFrom: { $lte: now }, validUntil: { $gte: now } })
    .select("code type value maxDiscount minOrderValue description validUntil")
    .sort({ createdAt: -1 });
  new ApiResponse(200, { coupons }, "Coupons").send(res);
});

// POST /marketing/newsletter/subscribe
const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new ApiError(400, "Valid email is required");
  await NewsletterSubscriber.findOneAndUpdate(
    { email: email.toLowerCase() },
    { email: email.toLowerCase(), isSubscribed: true, source: req.body.source || "website" },
    { upsert: true, new: true }
  );
  new ApiResponse(200, {}, "Subscribed to ZEVORA newsletter").send(res);
});

// GET /marketing/campaigns — active storefront banners
const listCampaigns = asyncHandler(async (req, res) => {
  const now = new Date();
  const campaigns = await Campaign.find({
    isActive: true,
    startsAt: { $lte: now },
    $or: [{ endsAt: null }, { endsAt: { $gte: now } }],
  }).sort({ createdAt: -1 });
  new ApiResponse(200, { campaigns }, "Campaigns").send(res);
});

// POST /marketing/referrals/track — referral signup bonus
const trackReferral = asyncHandler(async (req, res) => {
  const { referralCode } = req.body;
  if (!referralCode) throw new ApiError(400, "Referral code is required");
  const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() });
  if (!referrer) throw new ApiError(400, "Invalid referral code");
  if (String(referrer._id) === String(req.user._id)) throw new ApiError(400, "Cannot refer yourself");
  await User.updateOne({ _id: referrer._id }, { $inc: { rewardPoints: 100 } });
  await User.updateOne({ _id: req.user._id }, { $inc: { rewardPoints: 50 }, referredBy: referralCode.toUpperCase() });
  new ApiResponse(200, { referrer: referrer.name }, "Referral bonus applied").send(res);
});

// ---------- Admin: coupons ----------
const adminCreateCoupon = asyncHandler(async (req, res) => {
  const data = { ...req.validated.body, code: req.validated.body.code.toUpperCase() };
  const coupon = await Coupon.create(data);
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "coupon.create", entity: "Coupon", entityId: coupon._id, req });
  new ApiResponse(201, { coupon }, "Coupon created").send(res);
});

const adminListCoupons = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [coupons, total] = await Promise.all([
    Coupon.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(),
  ]);
  new ApiResponse(200, { coupons }, "Coupons", buildMeta(total, page, limit)).send(res);
});

const adminUpdateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) throw new ApiError(404, "Coupon not found");
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "coupon.update", entity: "Coupon", entityId: coupon._id, req });
  new ApiResponse(200, { coupon }, "Coupon updated").send(res);
});

const adminDeleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  await coupon.deleteOne();
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "coupon.delete", entity: "Coupon", entityId: coupon._id, req });
  new ApiResponse(200, {}, "Coupon deleted").send(res);
});

// ---------- Admin: campaigns ----------
const adminCreateCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.create(req.validated.body);
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "campaign.create", entity: "Campaign", entityId: campaign._id, req });
  new ApiResponse(201, { campaign }, "Campaign created").send(res);
});

const adminListCampaigns = asyncHandler(async (req, res) => {
  const campaigns = await Campaign.find().sort({ createdAt: -1 });
  new ApiResponse(200, { campaigns }, "Campaigns").send(res);
});

const adminDeleteCampaign = asyncHandler(async (req, res) => {
  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) throw new ApiError(404, "Campaign not found");
  await campaign.deleteOne();
  new ApiResponse(200, {}, "Campaign deleted").send(res);
});

// ---------- Admin: expenses ----------
const createExpense = asyncHandler(async (req, res) => {
  const Expense = require("../models/Expense");
  const expense = await Expense.create({ ...req.validated.body, recordedBy: req.staff._id });
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "expense.create", entity: "Expense", entityId: expense._id, req });
  new ApiResponse(201, { expense }, "Expense recorded").send(res);
});

const listExpenses = asyncHandler(async (req, res) => {
  const Expense = require("../models/Expense");
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  const [expenses, total] = await Promise.all([
    Expense.find(filter).sort({ date: -1 }).skip(skip).limit(limit),
    Expense.countDocuments(filter),
  ]);
  new ApiResponse(200, { expenses }, "Expenses", buildMeta(total, page, limit)).send(res);
});

module.exports = {
  validateCoupon, listCoupons, subscribeNewsletter, listCampaigns, trackReferral,
  adminCreateCoupon, adminListCoupons, adminUpdateCoupon, adminDeleteCoupon,
  adminCreateCampaign, adminListCampaigns, adminDeleteCampaign,
  createExpense, listExpenses,
};
