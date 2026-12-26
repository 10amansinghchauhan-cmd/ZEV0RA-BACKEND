const express = require("express");
const categories = require("../controllers/categoryController");
const validate = require("../middleware/validate");
const { authenticate, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { uploadSingle } = require("../middleware/upload");
const { PERMISSIONS } = require("../utils/constants");
const v = require("../validators/productValidators");

const router = express.Router();

router.get("/", categories.listCategories);
router.get("/:id", categories.getCategory);
router.post("/", authenticate, requireStaff, requirePermission(PERMISSIONS.CATEGORY_MANAGE), uploadSingle("image"), validate({ body: v.categorySchema }), categories.createCategory);
router.put("/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.CATEGORY_MANAGE), uploadSingle("image"), validate({ body: v.categorySchema.partial() }), categories.updateCategory);
router.delete("/:id", authenticate, requireStaff, requirePermission(PERMISSIONS.CATEGORY_MANAGE), categories.deleteCategory);

module.exports = router;
