const cron = require("node-cron");
const inventoryService = require("../services/inventoryService");
const Staff = require("../models/Staff");
const { notifyStaff } = require("../services/notificationService");

/**
 * Daily low-stock sweep: notifies warehouse staff + managers when
 * products or raw materials fall below the configured threshold.
 */
const runLowStockCheck = async () => {
  try {
    const { products, materials, threshold } = await inventoryService.getLowStock();
    if (products.length === 0 && materials.length === 0) return;

    const warehouseStaff = await Staff.find({ isActive: true })
      .populate("role")
      .populate("department")
      .lean();

    const targets = warehouseStaff.filter(
      (s) => s.role?.name === "warehouse-staff" || s.role?.name === "manager" || s.role?.name === "super-admin"
    );

    for (const staff of targets) {
      await notifyStaff(
        staff._id,
        "inventory.low-stock",
        "Low stock alert",
        `${products.length} product(s) and ${materials.length} raw material(s) below ${threshold} units.`,
        "/admin"
      );
    }
    // eslint-disable-next-line no-console
    console.log(`[job:low-stock] Alerted ${targets.length} staff — ${products.length} products, ${materials.length} materials low.`);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("[job:low-stock] failed:", err.message);
  }
};

const startLowStockJob = () => {
  // Daily at 08:00 server time
  cron.schedule("0 8 * * *", runLowStockCheck);
  // eslint-disable-next-line no-console
  console.log("[job] Low-stock check scheduled (daily 08:00)");
};

module.exports = { startLowStockJob, runLowStockCheck };
