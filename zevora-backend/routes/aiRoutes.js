const express = require("express");
const ai = require("../controllers/aiController");
const { authenticate, requireUser } = require("../middleware/auth");
const { aiLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.use(authenticate, requireUser);

router.get("/credits", ai.getCredits);
router.post("/generate", aiLimiter, ai.generate);
router.post("/logo", aiLimiter, ai.generateLogo);
router.post("/remove-background", aiLimiter, ai.removeBackground);
router.post("/enhance", aiLimiter, ai.enhance);
router.post("/image-to-design", aiLimiter, ai.imageToDesign);
router.post("/quality-check", aiLimiter, ai.qualityCheck);
router.post("/recommendations", aiLimiter, ai.recommendations);

module.exports = router;
