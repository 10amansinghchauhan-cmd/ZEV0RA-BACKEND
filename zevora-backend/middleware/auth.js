const jwt = require("jsonwebtoken");
const config = require("../config/env");
const ApiError = require("../utils/ApiError");
const User = require("../models/User");
const Staff = require("../models/Staff");

/**
 * Extracts JWT from HttpOnly cookie (preferred) or Authorization: Bearer.
 */
const extractToken = (req) => {
  if (req.cookies && req.cookies.zevora_access) return req.cookies.zevora_access;
  const auth = req.headers.authorization || "";
  if (auth.startsWith("Bearer ")) return auth.split(" ")[1];
  return null;
};

/**
 * Verifies the token, loads the identity from DB (so deactivation takes
 * effect immediately), and attaches req.user (customer) or req.staff.
 */
const authenticate = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) throw new ApiError(401, "Authentication required");

    const payload = jwt.verify(token, config.jwt.secret);

    if (payload.type === "staff") {
      const staff = await Staff.findById(payload.id)
        .populate("role")
        .populate("department")
        .populate("manager", "name");
      if (!staff) throw new ApiError(401, "Staff account not found");
      if (!staff.isActive) throw new ApiError(403, "Staff account is deactivated");
      req.staff = staff;
      req.identity = { kind: "staff", id: staff._id, role: staff.role?.name };
    } else {
      const user = await User.findById(payload.id);
      if (!user) throw new ApiError(401, "Account not found");
      if (!user.isActive) throw new ApiError(403, "Account is deactivated");
      req.user = user;
      req.identity = { kind: "user", id: user._id };
    }
    return next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    return next(new ApiError(401, "Invalid or expired token"));
  }
};

/** Customer-only guard. */
const requireUser = (req, res, next) => {
  if (!req.user) return next(new ApiError(403, "Customer access required"));
  return next();
};

/** Staff-only guard. */
const requireStaff = (req, res, next) => {
  if (!req.staff) return next(new ApiError(403, "Staff access required"));
  return next();
};

module.exports = { authenticate, requireUser, requireStaff, extractToken };
