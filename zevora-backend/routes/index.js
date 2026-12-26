const express = require("express");

const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const staffRoutes = require("./staffRoutes");
const productRoutes = require("./productRoutes");
const categoryRoutes = require("./categoryRoutes");
const inventoryRoutes = require("./inventoryRoutes");
const cartRoutes = require("./cartRoutes");
const wishlistRoutes = require("./wishlistRoutes");
const orderRoutes = require("./orderRoutes");
const designRoutes = require("./designRoutes");
const paymentRoutes = require("./paymentRoutes");
const productionRoutes = require("./productionRoutes");
const shippingRoutes = require("./shippingRoutes");
const aiRoutes = require("./aiRoutes");
const supportRoutes = require("./supportRoutes");
const marketingRoutes = require("./marketingRoutes");
const analyticsRoutes = require("./analyticsRoutes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/admin", staffRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/cart", cartRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/orders", orderRoutes);
router.use("/designs", designRoutes);
router.use("/payments", paymentRoutes);
router.use("/production", productionRoutes);
router.use("/shipping", shippingRoutes);
router.use("/ai", aiRoutes);
router.use("/support", supportRoutes);
router.use("/marketing", marketingRoutes);
router.use("/analytics", analyticsRoutes);

module.exports = router;
