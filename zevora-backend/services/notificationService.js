const Notification = require("../models/Notification");
const emailService = require("./emailService");

/**
 * Notification hub: creates in-app notifications and dispatches email
 * hooks for order/payment/production/shipment/task events.
 * SMS/WhatsApp can be added here later without touching controllers.
 */
const notify = async ({ recipientType, recipientId, type, title, message = "", link = "" }) => {
  try {
    return await Notification.create({ recipientType, recipientId, type, title, message, link });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[notify] failed:", err.message);
    return null;
  }
};

const notifyUser = (userId, type, title, message, link) =>
  notify({ recipientType: "user", recipientId: userId, type, title, message, link });

const notifyStaff = (staffId, type, title, message, link) =>
  notify({ recipientType: "staff", recipientId: staffId, type, title, message, link });

module.exports = { notify, notifyUser, notifyStaff, emailService };
