const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const Payment = require("../models/Payment");
const Refund = require("../models/Refund");
const Expense = require("../models/Expense");
const { RawMaterial } = require("../models/Inventory");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

/**
 * Finance & analytics. Revenue and profit are NEVER conflated:
 *  - revenue  = sum of paid order totals
 *  - estimated profit = revenue − COGS (unitPrice × qty is snapshot cost proxy
 *    via items lineTotal) − recorded expenses
 * Figures derived from snapshots are labelled "estimated".
 */

const dateRange = (query) => {
  const from = query.from ? new Date(query.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const to = query.to ? new Date(query.to) : new Date();
  return { from, to };
};

// GET /analytics/overview
const overview = asyncHandler(async (req, res) => {
  const { from, to } = dateRange(req.query);
  const paidFilter = { paymentStatus: "paid", createdAt: { $gte: from, $lte: to } };

  const [revenueAgg, orderCount, pendingCount, completedCount, customerCount, refundAgg, expenseAgg] = await Promise.all([
    Order.aggregate([{ $match: paidFilter }, { $group: { _id: null, revenue: { $sum: "$total" } } }]),
    Order.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Order.countDocuments({ orderStatus: { $nin: ["delivered", "cancelled", "returned"] } }),
    Order.countDocuments({ orderStatus: "delivered" }),
    User.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Refund.aggregate([{ $match: { status: "processed", createdAt: { $gte: from, $lte: to } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
    Expense.aggregate([{ $match: { date: { $gte: from, $lte: to } } }, { $group: { _id: null, total: { $sum: "$amount" } } }]),
  ]);

  const revenue = revenueAgg[0]?.revenue || 0;
  const refunds = refundAgg[0]?.total || 0;
  const expenses = expenseAgg[0]?.total || 0;
  // Estimated profit: revenue minus refunds minus recorded expenses.
  // (COGS is tracked via product costs in finance reports; this is an estimate.)
  const estimatedProfit = revenue - refunds - expenses;

  new ApiResponse(200, {
    range: { from, to },
    revenue,
    refunds,
    expenses,
    estimatedProfit,
    profitNote: "Estimated — revenue minus refunds minus recorded expenses. Not audited profit.",
    totalOrders: orderCount,
    pendingOrders: pendingCount,
    completedOrders: completedCount,
    newCustomers: customerCount,
  }, "Overview analytics").send(res);
});

// GET /analytics/sales — monthly sales
const sales = asyncHandler(async (req, res) => {
  const { from, to } = dateRange(req.query);
  const monthly = await Order.aggregate([
    { $match: { paymentStatus: "paid", createdAt: { $gte: from, $lte: to } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  new ApiResponse(200, { monthly }, "Monthly sales").send(res);
});

// GET /analytics/products — product-wise sales
const productSales = asyncHandler(async (req, res) => {
  const { from, to } = dateRange(req.query);
  const salesAgg = await Order.aggregate([
    { $match: { paymentStatus: "paid", createdAt: { $gte: from, $lte: to } } },
    { $unwind: "$items" },
    { $group: { _id: "$items.product", name: { $first: "$items.name" }, units: { $sum: "$items.quantity" }, revenue: { $sum: "$items.lineTotal" } } },
    { $sort: { revenue: -1 } },
    { $limit: 20 },
  ]);
  new ApiResponse(200, { products: salesAgg }, "Product sales").send(res);
});

// GET /analytics/finance — cost breakdown
const finance = asyncHandler(async (req, res) => {
  const { from, to } = dateRange(req.query);
  const byCategory = await Expense.aggregate([
    { $match: { date: { $gte: from, $lte: to } } },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);
  const pendingPayments = await Payment.countDocuments({ status: "pending" });
  const materials = await RawMaterial.find({ isActive: true });
  const inventoryValue = materials.reduce((sum, m) => sum + m.quantity * (m.costPerUnit || 0), 0);

  new ApiResponse(200, {
    expensesByCategory: byCategory,
    pendingPayments,
    rawMaterialInventoryValue: inventoryValue,
    note: "Inventory value covers raw materials only; finished-goods value tracked on Product stock.",
  }, "Finance report").send(res);
});

// GET /analytics/customers — customer growth
const customers = asyncHandler(async (req, res) => {
  const { from, to } = dateRange(req.query);
  const growth = await User.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, newCustomers: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  const total = await User.countDocuments();
  new ApiResponse(200, { total, growth }, "Customer growth").send(res);
});

// GET /analytics/top-products — catalogue performance
const topProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true }).sort({ soldCount: -1 }).limit(10)
    .select("name sku price stockQuantity soldCount rating");
  new ApiResponse(200, { products }, "Top products").send(res);
});

module.exports = { overview, sales, productSales, finance, customers, topProducts };
