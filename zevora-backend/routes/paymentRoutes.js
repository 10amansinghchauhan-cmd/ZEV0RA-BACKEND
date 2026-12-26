const express = require("express");
const payments = require("../controllers/paymentController");
const { authenticate, requireUser, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { paymentLimiter } = require("../middleware/rateLimiter");
const { PERMISSIONS } = require("../utils/constants");

const router = express.Router();

// Webhook — raw body mounted in app.js, signature-verified in controller
router.post("/webhook", payments.webhook);

// Customer
router.post("/create-order", authenticate, requireUser, paymentLimiter, payments.createPaymentOrder);
router.post("/verify", authenticate, requireUser, paymentLimiter, payments.verifyPayment);
router.get("/:orderId", authenticate, payments.getPaymentStatus);

// Admin
router.get("/", authenticate, requireStaff, requirePermission(PERMISSIONS.FINANCE_VIEW), payments.listPayments);
router.post("/refund", authenticate, requireStaff, requirePermission(PERMISSIONS.REFUND_PROCESS), payments.processRefund);

module.exports = router;
