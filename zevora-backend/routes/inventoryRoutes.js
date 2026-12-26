const express = require("express");
const inventory = require("../controllers/inventoryController");
const validate = require("../middleware/validate");
const { authenticate, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { PERMISSIONS } = require("../utils/constants");
const v = require("../validators/productValidators");

const router = express.Router();

router.use(authenticate, requireStaff, requirePermission(PERMISSIONS.INVENTORY_MANAGE));

router.get("/", inventory.getStockOverview);
router.get("/low-stock", inventory.getLowStock);
router.get("/raw-materials", inventory.listRawMaterials);
router.post("/raw-materials", validate({ body: v.rawMaterialSchema }), inventory.createRawMaterial);
router.patch("/raw-materials/:id", inventory.adjustRawMaterial);
router.get("/movements", inventory.listMovements);

module.exports = router;
