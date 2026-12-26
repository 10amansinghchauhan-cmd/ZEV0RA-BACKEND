const mongoose = require("mongoose");

/** In-app notification (email/SMS hooks live in services/notificationService). */
const notificationSchema = new mongoose.Schema(
  {
    recipientType: { type: String, enum: ["user", "staff"], required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, required: true },
    type: { type: String, required: true, trim: true }, // order.placed, payment.success, task.assigned…
    title: { type: String, required: true },
    message: { type: String, default: "" },
    link: { type: String, default: "" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipientType: 1, recipientId: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
