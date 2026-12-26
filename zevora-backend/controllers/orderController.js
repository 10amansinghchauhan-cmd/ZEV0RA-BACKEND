const Order = require("../models/Order");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const orderService = require("../services/orderService");
const inventoryService = require("../services/inventoryService");
const { logAudit } = require("../services/auditService");
const { ORDER_STATUS } = require("../utils/constants");

// POST /orders — create from cart (server-side pricing)
const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrderFromCart(req.user._id, req.validated.body);
  new ApiResponse(201, { order }, "Order created").send(res);
});

// GET /orders/my-orders — customer history
const myOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments({ user: req.user._id }),
  ]);
  new ApiResponse(200, { orders }, "My orders", buildMeta(total, page, limit)).send(res);
});

// GET /orders/:id — customer (own) or staff
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) throw new ApiError(404, "Order not found");
  if (req.user && String(order.user._id || order.user) !== String(req.user._id)) {
    throw new ApiError(403, "Not your order");
  }
  new ApiResponse(200, { order }, "Order").send(res);
});

// GET /orders — admin list
const listOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.orderStatus = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
  if (req.query.search) filter.orderId = { $regex: req.query.search, $options: "i" };
  const [orders, total] = await Promise.all([
    Order.find(filter).populate("user", "name email").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  new ApiResponse(200, { orders }, "Orders", buildMeta(total, page, limit)).send(res);
});

// PATCH /orders/:id/status — staff: order:update
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.validated.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");
  if (!ORDER_STATUS.includes(status)) throw new ApiError(400, "Invalid status");
  if (["cancelled", "delivered", "returned"].includes(order.orderStatus)) {
    throw new ApiError(400, `Order is already ${order.orderStatus} and cannot change`);
  }
  await orderService.updateOrderStatus(order, status, req.staff._id, note);
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "order.status.update", entity: "Order", entityId: order._id, details: { status, note }, req });
  new ApiResponse(200, { order }, "Order status updated").send(res);
});

// POST /orders/:id/cancel — customer, per policy (only before production)
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  if (!["placed", "payment-verified", "design-verification"].includes(order.orderStatus)) {
    throw new ApiError(400, "This order can no longer be cancelled (production already started)");
  }
  // Restore stock
  for (const item of order.items) {
    if (item.product) {
      await inventoryService.incrementStock(item.product, item.quantity, { reason: "order-cancelled", reference: order.orderId });
    }
  }
  await orderService.updateOrderStatus(order, "cancelled", null, "Cancelled by customer");
  new ApiResponse(200, { order }, "Order cancelled").send(res);
});

// GET /orders/:id/invoice — invoice data (PDF-ready JSON)
const getInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email phone");
  if (!order) throw new ApiError(404, "Order not found");
  if (req.user && String(order.user._id || order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  const invoice = {
    invoiceNumber: `INV-${order.orderId}`,
    orderId: order.orderId,
    issuedAt: new Date().toISOString(),
    billFrom: { name: "ZEVORA", email: "billing@zevora.in" },
    billTo: order.shippingAddress,
    items: order.items.map((i) => ({
      name: i.name, sku: i.sku, size: i.size, color: i.color,
      qty: i.quantity, unitPrice: i.unitPrice, customizationCharge: i.customizationCharge, lineTotal: i.lineTotal,
    })),
    subtotal: order.subtotal,
    discount: order.discount,
    shippingFee: order.shippingFee,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
  };
  new ApiResponse(200, { invoice }, "Invoice").send(res);
});

// GET /orders/track/:orderId — public tracking by order id (no auth needed)
const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId.toUpperCase() })
    .select("orderId orderStatus paymentStatus trackingId courier timeline createdAt items.name items.quantity");
  if (!order) throw new ApiError(404, "Order not found");
  new ApiResponse(200, { order }, "Order tracking").send(res);
});

module.exports = {
  createOrder, myOrders, getOrder, listOrders,
  updateOrderStatus, cancelOrder, getInvoice, trackOrder,
};
