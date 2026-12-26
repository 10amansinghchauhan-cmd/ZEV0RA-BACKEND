const User = require("../models/User");
const Order = require("../models/Order");
const Notification = require("../models/Notification");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");

// GET /users/profile
const getProfile = asyncHandler(async (req, res) => {
  new ApiResponse(200, { user: req.user.toSafeJSON() }, "Profile").send(res);
});

// PUT /users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const updates = req.validated.body;
  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  new ApiResponse(200, { user: user.toSafeJSON() }, "Profile updated").send(res);
});

// GET /users/addresses
const getAddresses = asyncHandler(async (req, res) => {
  new ApiResponse(200, { addresses: req.user.addresses }, "Addresses").send(res);
});

// POST /users/addresses
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = req.validated.body;
  if (addr.isDefault) user.addresses.forEach((a) => { a.isDefault = false; });
  if (user.addresses.length === 0) addr.isDefault = true;
  user.addresses.push(addr);
  await user.save();
  new ApiResponse(201, { addresses: user.addresses }, "Address added").send(res);
});

// PUT /users/addresses/:id
const updateAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.id);
  if (!addr) throw new ApiError(404, "Address not found");
  Object.assign(addr, req.validated.body);
  if (req.validated.body.isDefault) user.addresses.forEach((a) => { if (a._id !== addr._id) a.isDefault = false; });
  await user.save();
  new ApiResponse(200, { addresses: user.addresses }, "Address updated").send(res);
});

// DELETE /users/addresses/:id
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const addr = user.addresses.id(req.params.id);
  if (!addr) throw new ApiError(404, "Address not found");
  addr.deleteOne();
  await user.save();
  new ApiResponse(200, { addresses: user.addresses }, "Address deleted").send(res);
});

// GET /users/orders — customer order history
const getMyOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments({ user: req.user._id }),
  ]);
  new ApiResponse(200, { orders }, "Orders", buildMeta(total, page, limit)).send(res);
});

// GET /users/rewards
const getRewards = asyncHandler(async (req, res) => {
  new ApiResponse(200, { rewardPoints: req.user.rewardPoints, referralCode: req.user.referralCode }, "Rewards").send(res);
});

// GET /users/notifications
const getNotifications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [notifications, total, unread] = await Promise.all([
    Notification.find({ recipientType: "user", recipientId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments({ recipientType: "user", recipientId: req.user._id }),
    Notification.countDocuments({ recipientType: "user", recipientId: req.user._id, isRead: false }),
  ]);
  new ApiResponse(200, { notifications, unread }, "Notifications", buildMeta(total, page, limit)).send(res);
});

// PATCH /users/notifications/:id/read
const markNotificationRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipientType: "user", recipientId: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!n) throw new ApiError(404, "Notification not found");
  new ApiResponse(200, { notification: n }, "Marked as read").send(res);
});

module.exports = {
  getProfile, updateProfile, getAddresses, addAddress,
  updateAddress, deleteAddress, getMyOrders, getRewards,
  getNotifications, markNotificationRead,
};
