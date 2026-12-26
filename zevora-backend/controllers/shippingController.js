const Shipment = require("../models/Shipment");
const Order = require("../models/Order");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const orderService = require("../services/orderService");
const { logAudit } = require("../services/auditService");
const { SHIPMENT_STATUS } = require("../utils/constants");

const generateTrackingId = () => `ZVTRK${Math.floor(100000 + Math.random() * 900000)}IN`;

// POST /shipping — create shipment for a packed order (staff: shipping:manage)
const createShipment = asyncHandler(async (req, res) => {
  const { orderId, courier, shippingCharge } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (await Shipment.findOne({ order: order._id })) throw new ApiError(409, "Shipment already exists for this order");

  const shipment = await Shipment.create({
    order: order._id,
    courier: courier || "ZEVORA Express",
    trackingId: generateTrackingId(),
    status: "dispatched",
    dispatchedAt: new Date(),
    shippingCharge: shippingCharge ?? order.shippingFee,
    handledBy: req.staff._id,
    trackingHistory: [{ status: "dispatched", location: "ZEVORA Warehouse", note: "Package handed to courier", at: new Date() }],
  });

  order.trackingId = shipment.trackingId;
  order.courier = shipment.courier;
  await orderService.updateOrderStatus(order, "shipped", req.staff._id, `Dispatched via ${shipment.courier}`);

  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "shipping.create", entity: "Shipment", entityId: shipment._id, details: { trackingId: shipment.trackingId }, req });
  new ApiResponse(201, { shipment }, "Shipment created").send(res);
});

// GET /shipping — dispatch queue
const listShipments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const [shipments, total] = await Promise.all([
    Shipment.find(filter).populate("order", "orderId total").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Shipment.countDocuments(filter),
  ]);
  new ApiResponse(200, { shipments }, "Shipments", buildMeta(total, page, limit)).send(res);
});

// GET /shipping/:id
const getShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id).populate("order");
  if (!shipment) throw new ApiError(404, "Shipment not found");
  new ApiResponse(200, { shipment }, "Shipment").send(res);
});

// PATCH /shipping/:id/status — staff: shipping:manage
const updateShipmentStatus = asyncHandler(async (req, res) => {
  const { status, location, note } = req.body;
  if (!SHIPMENT_STATUS.includes(status)) throw new ApiError(400, "Invalid status");
  const shipment = await Shipment.findById(req.params.id);
  if (!shipment) throw new ApiError(404, "Shipment not found");

  shipment.status = status;
  shipment.trackingHistory.push({ status, location: location || "", note: note || "", at: new Date() });
  if (status === "delivered") shipment.deliveredAt = new Date();
  await shipment.save();

  const order = await Order.findById(shipment.order);
  if (order && status === "delivered") {
    await orderService.updateOrderStatus(order, "delivered", req.staff._id, "Delivered");
  }

  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "shipping.status", entity: "Shipment", entityId: shipment._id, details: { status }, req });
  new ApiResponse(200, { shipment }, "Shipment updated").send(res);
});

// GET /shipping/track/:trackingId — public customer tracking
const trackShipment = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findOne({ trackingId: req.params.trackingId.toUpperCase() })
    .populate("order", "orderId orderStatus total createdAt");
  if (!shipment) throw new ApiError(404, "Tracking ID not found");
  new ApiResponse(200, { shipment }, "Shipment tracking").send(res);
});

module.exports = { createShipment, listShipments, getShipment, updateShipmentStatus, trackShipment };
