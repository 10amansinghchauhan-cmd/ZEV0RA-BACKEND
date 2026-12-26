const mongoose = require("mongoose");
const { TICKET_STATUS } = require("../utils/constants");

/** Support ticket with threaded messages + optional return/refund linkage. */
const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true, trim: true },
    category: { type: String, enum: ["general", "order", "return", "refund", "complaint", "design"], default: "general" },
    priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    status: { type: String, enum: TICKET_STATUS, default: "open" },
    order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
    messages: [
      {
        from: { type: String, enum: ["customer", "staff"], required: true },
        author: { type: mongoose.Schema.Types.ObjectId, ref: "Staff", default: null },
        text: { type: String, required: true },
        at: { type: Date, default: Date.now },
      },
    ],
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

supportTicketSchema.index({ user: 1, createdAt: -1 });
supportTicketSchema.index({ status: 1, assignedTo: 1 });

module.exports = mongoose.model("SupportTicket", supportTicketSchema);
