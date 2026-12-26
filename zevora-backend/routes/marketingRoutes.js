const express = require("express");
const marketing = require("../controllers/marketingController");
const validate = require("../middleware/validate");
const { authenticate, requireUser, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { PERMISSIONS } = require("../utils/constants");
const v = require("../validators/staffValidators");

const router = express.Router();

// Public / customer
router.post("/newsletter/subscribe", marketing.subscribeNewsletter);
router.get("/campaigns", marketing.listCampaigns);
router.get("/coupons", authenticate, requireUser, marketing.listCoupons);
router.post("/validate-coupon", authenticate, requireUser, marketing.validateCoupon);
router.post("/referrals/track", authenticate, requireUser, marketing.trackReferral);

// Admin — coupons
router.post("/admin/coupons", authenticate, requireStaff, requirePermission(PERMISSIONS.COUPON_MANAGE), validate({ body: v.createCouponSchema }), marketing.adminCreateCoupon);
router.get("/admin/coupons", authenticate, requireStaff, requirePermission(PERMISSIONS.COUPON_MANAGE), marketing.adminListCoupons);
router.put("/admin/coupons/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.COUPON_MANAGE), marketing.adminUpdateCoupon);
router.delete("/admin/coupons/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.COUPON_MANAGE), marketing.adminDeleteCoupon);

// Admin — campaigns
router.post("/admin/campaigns", authenticate, requireStaff, requirePermission(PERMISSIONS.MARKETING_MANAGE), validate({ body: v.createCampaignSchema }), marketing.adminCreateCampaign);
router.get("/admin/campaigns", authenticate, requireStaff, requirePermission(PERMISSIONS.MARKETING_MANAGE), marketing.adminListCampaigns);
router.delete("/admin/campaigns/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.MARKETING_MANAGE), marketing.adminDeleteCampaign);

// Admin — expenses (finance)
router.post("/admin/expenses", authenticate, requireStaff, requirePermission(PERMISSIONS.FINANCE_VIEW), validate({ body: v.createExpenseSchema }), marketing.createExpense);
router.get("/admin/expenses", authenticate, requireStaff, requirePermission(PERMISSIONS.FINANCE_VIEW), marketing.listExpenses);

module.exports = router;
