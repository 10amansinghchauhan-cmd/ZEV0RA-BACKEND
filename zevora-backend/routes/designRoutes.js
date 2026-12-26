const express = require("express");
const designs = require("../controllers/designController");
const validate = require("../middleware/validate");
const { authenticate, requireUser, requireStaff } = require("../middleware/auth");
const { requirePermission } = require("../middleware/rbac");
const { uploadSingle } = require("../middleware/upload");
const { PERMISSIONS } = require("../utils/constants");
const v = require("../validators/orderValidators");

const router = express.Router();

// Public community feed
router.get("/community", designs.communityDesigns);

// Customer
router.post("/", authenticate, requireUser, validate({ body: v.designSchema }), designs.saveDesign);
router.get("/", authenticate, requireUser, designs.myDesigns);
router.get("/:id", authenticate, designs.getDesign);
router.put("/:id", authenticate, requireUser, validate({ body: v.designSchema.partial() }), designs.updateDesign);
router.delete("/:id", authenticate, requireUser, designs.deleteDesign);
router.post("/:id/submit", authenticate, requireUser, designs.submitDesign);
router.post("/:id/like", authenticate, requireUser, designs.likeDesign);
router.post("/upload", authenticate, requireUser, uploadSingle("artwork"), designs.uploadArtwork);

// Staff review
router.get("/admin/queue", authenticate, requireStaff, requirePermission(PERMISSIONS.DESIGN_REVIEW), designs.reviewQueue);
router.post("/:id/review", authenticate, requireStaff, requirePermission(PERMISSIONS.DESIGN_REVIEW), validate({ body: v.designReviewSchema }), designs.reviewDesign);

module.exports = router;
