const express = require("express");
const orders = require("../controllers/orderController");
const validate = require("../middleware/validate");
const { authenticate, requireUser, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { PERMISSIONS } = require("../utils/constants");
const v = require("../validators/orderValidators");

const router = express.Router();

// Public tracking (order id only)
router.get("/track/:orderId", orders.trackOrder);

// Customer
router.post("/", authenticate, requireUser, validate({ body: v.createOrderSchema }), orders.createOrder);
router.get("/my-orders", authenticate, requireUser, orders.myOrders);
router.get("/:id", authenticate, orders.getOrder);
router.get("/:id/invoice", authenticate, orders.getInvoice);
router.post("/:id/cancel", authenticate, requireUser, orders.cancelOrder);

// Admin
router.get("/", authenticate, requireStaff, requirePermission(PERMISSIONS.ORDER_VIEW), orders.listOrders);
router.patch("/:id/status", authenticate, requireStaff, requirePermission(PERMISSIONS.ORDER_UPDATE), validate({ body: v.updateOrderStatusSchema }), orders.updateOrderStatus);

module.exports = router;
