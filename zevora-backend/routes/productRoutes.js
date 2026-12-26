const express = require("express");
const products = require("../controllers/productController");
const validate = require("../middleware/validate");
const { authenticate, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { uploadMultiple } = require("../middleware/upload");
const { PERMISSIONS } = require("../utils/constants");
const v = require("../validators/productValidators");

const router = express.Router();

// Public
router.get("/featured", products.featured);
router.get("/bestsellers", products.bestsellers);
router.get("/new-arrivals", products.newArrivals);
router.get("/", products.listProducts);
router.get("/:idOrSlug", products.getProduct);

// Staff-only mutations
router.post("/", authenticate, requireStaff, requirePermission(PERMISSIONS.PRODUCT_CREATE), uploadMultiple("images", 8), validate({ body: v.productSchema }), products.createProduct);
router.put("/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.PRODUCT_UPDATE), uploadMultiple("images", 8), validate({ body: v.updateProductSchema }), products.updateProduct);
router.delete("/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.PRODUCT_DELETE), products.deleteProduct);
router.patch("/:id/stock", authenticate, requireStaff, requirePermission(PERMISSIONS.INVENTORY_MANAGE), validate({ body: v.stockAdjustSchema }), products.adjustStock);

module.exports = router;
