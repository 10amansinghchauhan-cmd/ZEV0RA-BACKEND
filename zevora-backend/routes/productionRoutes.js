const express = require("express");
const production = require("../controllers/productionController");
const { authenticate, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { PERMISSIONS } = require("../utils/constants");

const router = express.Router();

router.use(authenticate, requireStaff, requirePermission(PERMISSIONS.PRODUCTION_MANAGE));

router.post("/jobs", production.createJobs);
router.get("/jobs", production.listJobs);
router.get("/jobs/:id", production.getJob);
router.patch("/jobs/:id/status", production.updateJobStatus);
router.post("/jobs/:id/quality-check", production.qualityCheck);

module.exports = router;
