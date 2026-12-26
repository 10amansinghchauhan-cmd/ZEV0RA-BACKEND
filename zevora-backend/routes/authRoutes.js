const express = require("express");
const auth = require("../controllers/authController");
const validate = require("../middleware/validate");
const { authenticate } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");
const v = require("../validators/authValidators");

const router = express.Router();

router.post("/register", authLimiter, validate({ body: v.registerSchema }), auth.register);
router.post("/login", authLimiter, validate({ body: v.loginSchema }), auth.login);
router.post("/logout", authenticate, auth.logout);
router.post("/refresh", auth.refresh);
router.get("/me", authenticate, auth.me);
router.post("/verify-email", validate({ body: v.verifyEmailSchema }), auth.verifyEmail);
router.post("/resend-verification", authLimiter, validate({ body: v.resendVerificationSchema }), auth.resendVerification);
router.post("/forgot-password", authLimiter, validate({ body: v.forgotPasswordSchema }), auth.forgotPassword);
router.post("/reset-password", validate({ body: v.resetPasswordSchema }), auth.resetPassword);
router.put("/change-password", authenticate, validate({ body: v.changePasswordSchema }), auth.changePassword);

module.exports = router;
