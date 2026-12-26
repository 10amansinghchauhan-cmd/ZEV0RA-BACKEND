const AuditLog = require("../models/AuditLog");

/**
 * Writes an audit record for sensitive actions. Fire-and-forget —
 * audit failures must never break the main request flow.
 */
const logAudit = async ({ actorType = "staff", actorId = null, actorEmail = "", action, entity = "", entityId = "", details = {}, req = null }) => {
  try {
    await AuditLog.create({
      actorType,
      actorId,
      actorEmail,
      action,
      entity,
      entityId: String(entityId || ""),
      details,
      ip: req ? (req.ip || req.headers["x-forwarded-for"] || "") : "",
      userAgent: req ? (req.headers["user-agent"] || "") : "",
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[audit] failed to write log:", err.message);
  }
};

module.exports = { logAudit };
