const express = require("express");
const users = require("../controllers/userController");
const validate = require("../middleware/validate");
const { authenticate, requireUser } = require("../middleware/auth");
const v = require("../validators/authValidators");

const router = express.Router();

router.use(authenticate, requireUser);

router.get("/profile", users.getProfile);
router.put("/profile", validate({ body: v.updateProfileSchema }), users.updateProfile);
router.get("/addresses", users.getAddresses);
router.post("/addresses", validate({ body: v.addressSchema }), users.addAddress);
router.put("/addresses/:id", validate({ body: v.addressSchema.partial() }), users.updateAddress);
router.delete("/addresses/:id", users.deleteAddress);
router.get("/orders", users.getMyOrders);
router.get("/rewards", users.getRewards);
router.get("/notifications", users.getNotifications);
router.patch("/notifications/:id/read", users.markNotificationRead);

module.exports = router;
