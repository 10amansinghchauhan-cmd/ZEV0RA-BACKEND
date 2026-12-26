const crypto = require("crypto");
const User = require("../models/User");
const Staff = require("../models/Staff");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { hashToken, generateToken, signAccessToken, signRefreshToken, verifyRefreshToken, setAuthCookies, clearAuthCookies } = require("../utils/tokens");
const emailService = require("../services/emailService");
const { logAudit } = require("../services/auditService");

/**
 * Authentication — customers AND staff share one login endpoint.
 * Public registration creates CUSTOMER accounts only. Staff accounts are
 * created exclusively by Super Admin via /admin/staff.
 */

const issueSession = async (res, identity, type) => {
  const access = signAccessToken(identity._id, type);
  const refresh = signRefreshToken(identity._id, type);
  identity.refreshTokens.push(hashToken(refresh));
  identity.lastLoginAt = new Date();
  await identity.save();
  setAuthCookies(res, access, refresh);
};

const sanitize = (doc) => (doc.toSafeJSON ? doc.toSafeJSON() : doc);

// POST /auth/register — customer only
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.validated.body;

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, "An account with this email already exists");

  const referralCode = `ZV-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
  const user = await User.create({ name, email, phone, password, referralCode });

  const token = generateToken();
  user.verifyTokenHash = hashToken(token);
  user.verifyTokenExpire = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  await emailService.welcome(user);
  await emailService.verifyEmail(user, token);

  new ApiResponse(201, { user: sanitize(user), requiresVerification: true }, "Account created. Please verify your email.").send(res);
});

// POST /auth/login — customer or staff
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;

  // Try staff first (staff emails are provisioned internally)
  const staff = await Staff.findOne({ email: email.toLowerCase() }).select("+password +refreshTokens").populate("role").populate("department");
  if (staff) {
    if (!staff.isActive) throw new ApiError(403, "Staff account is deactivated");
    const ok = await staff.comparePassword(password);
    if (!ok) throw new ApiError(401, "Invalid credentials");
    await issueSession(res, staff, "staff");
    await logAudit({ actorId: staff._id, actorEmail: staff.email, action: "auth.staff.login", entity: "Staff", entityId: staff._id, req });
    return new ApiResponse(200, { staff: sanitize(staff), role: staff.role?.name, permissions: staff.role?.permissions || [] }, "Logged in").send(res);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password +refreshTokens");
  if (!user) throw new ApiError(401, "Invalid credentials");
  if (!user.isActive) throw new ApiError(403, "Account is deactivated");
  const ok = await user.comparePassword(password);
  if (!ok) throw new ApiError(401, "Invalid credentials");
  await issueSession(res, user, "user");
  return new ApiResponse(200, { user: sanitize(user) }, "Logged in").send(res);
});

// POST /auth/logout — revoke refresh token + clear cookies
const logout = asyncHandler(async (req, res) => {
  const refresh = req.cookies?.zevora_refresh;
  if (refresh) {
    const hashed = hashToken(refresh);
    if (req.user) await User.updateOne({ _id: req.user._id }, { $pull: { refreshTokens: hashed } });
    if (req.staff) await Staff.updateOne({ _id: req.staff._id }, { $pull: { refreshTokens: hashed } });
  }
  clearAuthCookies(res);
  new ApiResponse(200, {}, "Logged out").send(res);
});

// POST /auth/refresh — rotate refresh token
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.zevora_refresh;
  if (!token) throw new ApiError(401, "Refresh token required");
  let payload;
  try { payload = verifyRefreshToken(token); } catch { throw new ApiError(401, "Invalid refresh token"); }

  const Model = payload.type === "staff" ? Staff : User;
  const identity = await Model.findById(payload.id).select("+refreshTokens");
  if (!identity || !identity.refreshTokens.includes(hashToken(token))) {
    throw new ApiError(401, "Refresh token revoked");
  }
  // Rotate: remove old, issue new
  identity.refreshTokens = identity.refreshTokens.filter((t) => t !== hashToken(token));
  await issueSession(res, identity, payload.type);
  new ApiResponse(200, { refreshed: true }, "Session refreshed").send(res);
});

// GET /auth/me
const me = asyncHandler(async (req, res) => {
  if (req.staff) {
    return new ApiResponse(200, {
      kind: "staff", staff: sanitize(req.staff),
      role: req.staff.role?.name, permissions: req.staff.role?.permissions || [],
      department: req.staff.department?.name,
    }, "Identity").send(res);
  }
  return new ApiResponse(200, { kind: "user", user: sanitize(req.user) }, "Identity").send(res);
});

// POST /auth/verify-email
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.validated.body;
  const user = await User.findOne({ verifyTokenHash: hashToken(token), verifyTokenExpire: { $gt: new Date() } });
  if (!user) throw new ApiError(400, "Invalid or expired verification token");
  user.isVerified = true;
  user.verifyTokenHash = undefined;
  user.verifyTokenExpire = undefined;
  await user.save();
  new ApiResponse(200, { user: sanitize(user) }, "Email verified").send(res);
});

// POST /auth/resend-verification
const resendVerification = asyncHandler(async (req, res) => {
  const { email } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (user && !user.isVerified) {
    const token = generateToken();
    user.verifyTokenHash = hashToken(token);
    user.verifyTokenExpire = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();
    await emailService.verifyEmail(user, token);
  }
  // Generic response — never reveal whether the email exists
  new ApiResponse(200, {}, "If the account exists and is unverified, a new code has been sent.").send(res);
});

// POST /auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.validated.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    const token = generateToken();
    user.resetTokenHash = hashToken(token);
    user.resetTokenExpire = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();
    await emailService.passwordReset(user, token);
  }
  new ApiResponse(200, {}, "If an account exists for that email, a reset link has been sent.").send(res);
});

// POST /auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.validated.body;
  const user = await User.findOne({ resetTokenHash: hashToken(token), resetTokenExpire: { $gt: new Date() } }).select("+refreshTokens");
  if (!user) throw new ApiError(400, "Invalid or expired reset token");
  user.password = password; // hashed by pre-save hook
  user.resetTokenHash = undefined;
  user.resetTokenExpire = undefined;
  user.refreshTokens = []; // revoke all sessions on password reset
  await user.save();
  new ApiResponse(200, {}, "Password reset successfully. Please login.").send(res);
});

// PUT /auth/change-password (customer)
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.validated.body;
  const user = await User.findById(req.user._id).select("+password");
  const ok = await user.comparePassword(currentPassword);
  if (!ok) throw new ApiError(401, "Current password is incorrect");
  user.password = newPassword;
  user.refreshTokens = [];
  await user.save();
  new ApiResponse(200, {}, "Password changed. Please login again.").send(res);
});

module.exports = {
  register, login, logout, refresh, me,
  verifyEmail, resendVerification, forgotPassword, resetPassword, changePassword,
};
