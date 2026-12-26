const express = require("express");
const shipping = require("../controllers/shippingController");
const { authenticate, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { PERMISSIONS } = require("../utils/constants");

const router = express.Router();

// Public tracking
router.get("/track/:trackingId", shipping.trackShipment);

// Staff
router.use(authenticate, requireStaff, requirePermission(PERMISSIONS.SHIPPING_MANAGE));
router.post("/", shipping.createShipment);
router.get("/", shipping.listShipments);
router.get("/:id", shipping.getShipment);
router.patch("/:id/status", shipping.updateShipmentStatus);

module.exports = router;
