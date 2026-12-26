const mongoose = require("mongoose");

/**
 * Immutable audit trail for sensitive staff/admin actions.
 * Written via services/auditService.js — never updated or deleted.
 */
const auditLogSchema = new mongoose.Schema(
  {
    actorType: { type: String, enum: ["staff", "user", "system"], required: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, default: null },
    actorEmail: { type: String, default: "" },
    action: { type: String, required: true, trim: true }, // e.g. "staff.create", "order.status.update"
    entity: { type: String, default: "" }, // e.g. "Staff", "Order"
    entityId: { type: String, default: "" },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: true }
);

auditLogSchema.index({ actorId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ entity: 1, entityId: 1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
