const express = require("express");
const analytics = require("../controllers/analyticsController");
const { authenticate, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { PERMISSIONS } = require("../utils/constants");

const router = express.Router();

router.use(authenticate, requireStaff, requirePermission(PERMISSIONS.ANALYTICS_VIEW));

router.get("/overview", analytics.overview);
router.get("/sales", analytics.sales);
router.get("/products", analytics.productSales);
router.get("/finance", analytics.finance);
router.get("/customers", analytics.customers);
router.get("/top-products", analytics.topProducts);

module.exports = router;
