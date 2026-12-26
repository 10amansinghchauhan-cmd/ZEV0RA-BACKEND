const SupportTicket = require("../models/SupportTicket");
const Order = require("../models/Order");
const Refund = require("../models/Refund");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const { logAudit } = require("../services/auditService");
const { notifyUser, notifyStaff } = require("../services/notificationService");

const generateTicketId = () => `T-${Math.floor(1000 + Math.random() * 9000)}`;

// POST /support/tickets — customer creates ticket
const createTicket = asyncHandler(async (req, res) => {
  const { subject, category, priority, orderId, message } = req.validated.body;
  if (orderId) {
    const order = await Order.findById(orderId);
    if (!order) throw new ApiError(404, "Order not found");
    if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  }
  const ticket = await SupportTicket.create({
    ticketId: generateTicketId(),
    user: req.user._id,
    subject, category, priority,
    order: orderId || null,
    messages: [{ from: "customer", text: message }],
  });
  new ApiResponse(201, { ticket }, "Ticket created").send(res);
});

// GET /support/tickets — customer tickets
const myTickets = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [tickets, total] = await Promise.all([
    SupportTicket.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    SupportTicket.countDocuments({ user: req.user._id }),
  ]);
  new ApiResponse(200, { tickets }, "My tickets", buildMeta(total, page, limit)).send(res);
});

// GET /support/tickets/:id — customer (own) or staff
const getTicket = asyncHandler(async (req, res) => {
  const ticket = await SupportTicket.findById(req.params.id).populate("assignedTo", "name");
  if (!ticket) throw new ApiError(404, "Ticket not found");
  if (req.user && String(ticket.user) !== String(req.user._id)) throw new ApiError(403, "Not your ticket");
  new ApiResponse(200, { ticket }, "Ticket").send(res);
});

// POST /support/tickets/:id/messages — customer or assigned staff replies
const replyTicket = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !String(text).trim()) throw new ApiError(400, "Message text is required");
  const ticket = await SupportTicket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, "Ticket not found");

  if (req.user) {
    if (String(ticket.user) !== String(req.user._id)) throw new ApiError(403, "Not your ticket");
    ticket.messages.push({ from: "customer", text });
  } else {
    ticket.messages.push({ from: "staff", author: req.staff._id, text });
    await notifyUser(ticket.user, "support.reply", "Support replied", `Ticket ${ticket.ticketId}: ${text.slice(0, 80)}`, "/account/support");
  }
  await ticket.save();
  new ApiResponse(200, { ticket }, "Reply added").send(res);
});

// GET /support/admin/tickets — staff: support:manage
const listTickets = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
  const [tickets, total] = await Promise.all([
    SupportTicket.find(filter).populate("user", "name email").populate("assignedTo", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),
    SupportTicket.countDocuments(filter),
  ]);
  new ApiResponse(200, { tickets }, "Tickets", buildMeta(total, page, limit)).send(res);
});

// PATCH /support/admin/tickets/:id — assign / status (staff: support:manage)
const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await SupportTicket.findById(req.params.id);
  if (!ticket) throw new ApiError(404, "Ticket not found");
  if (req.body.status) {
    ticket.status = req.body.status;
    if (req.body.status === "resolved") ticket.resolvedAt = new Date();
  }
  if (req.body.assignedTo) {
    ticket.assignedTo = req.body.assignedTo;
    await notifyStaff(req.body.assignedTo, "support.assigned", "Ticket assigned", `Ticket ${ticket.ticketId} assigned to you.`, "/admin");
  }
  await ticket.save();
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "support.ticket.update", entity: "SupportTicket", entityId: ticket._id, details: req.body, req });
  new ApiResponse(200, { ticket }, "Ticket updated").send(res);
});

// POST /support/returns — customer return request
const createReturnRequest = asyncHandler(async (req, res) => {
  const { orderId, reason } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  if (order.orderStatus !== "delivered") throw new ApiError(400, "Only delivered orders can be returned");

  const ticket = await SupportTicket.create({
    ticketId: generateTicketId(),
    user: req.user._id,
    subject: `Return request — ${order.orderId}`,
    category: "return",
    order: order._id,
    messages: [{ from: "customer", text: reason || "I would like to return this order." }],
  });
  new ApiResponse(201, { ticket }, "Return request created").send(res);
});

// POST /support/refunds — customer refund request
const createRefundRequest = asyncHandler(async (req, res) => {
  const { orderId, reason } = req.body;
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  if (order.paymentStatus !== "paid") throw new ApiError(400, "Only paid orders can be refunded");

  const refund = await Refund.create({
    order: order._id, user: req.user._id,
    amount: order.total, reason: reason || "", status: "requested",
    requestedBy: req.user._id,
  });
  new ApiResponse(201, { refund }, "Refund request created").send(res);
});

module.exports = {
  createTicket, myTickets, getTicket, replyTicket,
  listTickets, updateTicket, createReturnRequest, createRefundRequest,
};
