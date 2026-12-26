const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Design = require("../models/Design");
const Order = require("../models/Order");
const Coupon = require("../models/Coupon");
const User = require("../models/User");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");
const inventoryService = require("./inventoryService");
const { notifyUser, emailService } = require("./notificationService");

/**
 * Order creation — the money path. Rules enforced here:
 *  - Prices are read from the DB, never from the client.
 *  - Stock is decremented atomically; any failure rolls back prior decrements.
 *  - Every item stores a price snapshot so history is immutable.
 *  - Coupon eligibility/discount is computed server-side.
 *  - Custom designs must be approved before ordering.
 */

const generateOrderId = () => `ZV-${Math.floor(10000 + Math.random() * 90000)}`;

const computeCouponDiscount = async (couponCode, subtotal, userId) => {
  if (!couponCode) return { discount: 0, coupon: null, code: "" };
  const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
  if (!coupon || !coupon.isActive) throw new ApiError(400, "Invalid coupon code");
  const now = new Date();
  if (now < coupon.validFrom || now > coupon.validUntil) throw new ApiError(400, "Coupon is not valid at this time");
  if (subtotal < coupon.minOrderValue) throw new ApiError(400, `Coupon requires minimum order value ₹${coupon.minOrderValue}`);
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new ApiError(400, "Coupon usage limit reached");

  let discount = 0;
  if (coupon.type === "percentage") {
    discount = Math.round((subtotal * coupon.value) / 100);
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else if (coupon.type === "flat") {
    discount = Math.min(coupon.value, subtotal);
  }
  // free-shipping coupons are handled via shippingFee = 0 in caller
  return { discount, coupon, code: coupon.code };
};

const createOrderFromCart = async (userId, { address, deliveryOption = "standard", couponCode = "", paymentMethod = "upi", notes = "" }) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.product items.design");
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your cart is empty");

  const items = [];
  let subtotal = 0;
  const decremented = []; // for rollback

  try {
    for (const item of cart.items) {
      const product = item.product;
      if (!product || !product.isActive) throw new ApiError(400, "A product in your cart is no longer available");
      if (item.size && product.sizes.length && !product.sizes.includes(item.size)) {
        throw new ApiError(400, `Size ${item.size} is not available for ${product.name}`);
      }

      let unitPrice = product.effectivePrice();
      let customizationCharge = 0;
      let designId = null;

      if (item.isCustom) {
        const design = item.design;
        if (!design) throw new ApiError(400, "Custom design not found");
        if (design.status !== "approved" && design.status !== "production-ready") {
          throw new ApiError(400, "Custom design must be approved before ordering");
        }
        // Server-computed customization charge — never trust client price
        const sides = [design.frontPreview, design.backPreview, design.sleevePreview].filter(Boolean).length || 1;
        customizationCharge = config.pricing.customPrintChargePerSide * sides;
        designId = design._id;
      }

      const lineTotal = (unitPrice + customizationCharge) * item.quantity;
      subtotal += lineTotal;

      items.push({
        product: product._id,
        design: designId,
        name: item.isCustom ? `CUSTOM ${product.name.toUpperCase()}` : product.name,
        sku: product.sku,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        unitPrice,
        customizationCharge,
        lineTotal,
        isCustom: item.isCustom,
      });

      // Atomic stock decrement (throws if insufficient)
      await inventoryService.decrementStock(product._id, item.quantity, { reason: "order", reference: "pending" });
      decremented.push({ productId: product._id, qty: item.quantity });
    }

    const { discount, coupon, code } = await computeCouponDiscount(couponCode, subtotal, userId);
    const freeShipping = coupon && coupon.type === "free-shipping";
    const shippingFee = freeShipping || subtotal >= config.pricing.freeShippingThreshold
      ? 0
      : deliveryOption === "express" ? config.pricing.expressShippingFee : config.pricing.standardShippingFee;
    const total = Math.max(0, subtotal - discount + shippingFee);

    const order = await Order.create({
      orderId: generateOrderId(),
      user: userId,
      items,
      shippingAddress: address,
      deliveryOption,
      subtotal,
      discount,
      shippingFee,
      total,
      coupon: coupon?._id || null,
      couponCode: code,
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "cod-pending" : "pending",
      orderStatus: "placed",
      rewardPointsEarned: Math.floor(total / 10),
      notes,
      timeline: [{ status: "placed", note: "Order placed", at: new Date() }],
    });

    // Backfill stock movement references with the real order id
    const { StockMovement } = require("../models/Inventory");
    await StockMovement.updateMany(
      { itemType: "product", reference: "pending", reason: "order" },
      { $set: { reference: order.orderId } }
    );

    if (coupon) await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } });

    // Clear cart
    cart.items = [];
    await cart.save();

    // Rewards + notifications + email
    await User.updateOne({ _id: userId }, { $inc: { rewardPoints: order.rewardPointsEarned } });
    await notifyUser(userId, "order.placed", "Order confirmed", `Order ${order.orderId} placed successfully.`, `/track`);
    const user = await User.findById(userId);
    if (user) await emailService.orderConfirmation(user, order);

    return order;
  } catch (err) {
    // Rollback stock decrements so a failed order never eats inventory
    for (const d of decremented) {
      await Product.updateOne({ _id: d.productId }, { $inc: { stockQuantity: d.qty, soldCount: -d.qty } }).catch(() => {});
    }
    throw err;
  }
};

/** Advance order status with permission-aware timeline + notifications. */
const updateOrderStatus = async (order, newStatus, staffId, note = "") => {
  order.orderStatus = newStatus;
  order.timeline.push({ status: newStatus, note, updatedBy: staffId || null, at: new Date() });
  await order.save();

  await notifyUser(order.user, "order.status", "Order update", `Order ${order.orderId} is now: ${newStatus}.`, "/track");
  const user = await User.findById(order.user);
  if (user) {
    if (newStatus === "shipped") await emailService.shipmentUpdate(user, order, order.trackingId);
    else if (newStatus === "delivered") await emailService.deliveryConfirmation(user, order);
    else await emailService.productionUpdate(user, order, newStatus);
  }
  return order;
};

module.exports = { createOrderFromCart, updateOrderStatus, computeCouponDiscount, generateOrderId };
