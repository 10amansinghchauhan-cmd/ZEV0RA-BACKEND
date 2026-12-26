const ApiError = require("../utils/ApiError");
const { ROLES } = require("../utils/constants");

/**
 * Role-based access control. Super Admin bypasses permission checks.
 * IMPORTANT: permissions are enforced on the backend — frontend hiding
 * is never treated as security.
 */

/** Allow only specific roles. */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.staff) return next(new ApiError(403, "Staff access required"));
  if (!roles.includes(req.staff.role?.name)) {
    return next(new ApiError(403, `Requires role: ${roles.join(" or ")}`));
  }
  return next();
};

/** Allow only staff holding ALL listed permissions (super-admin bypasses). */
const requirePermission = (...permissions) => (req, res, next) => {
  if (!req.staff) return next(new ApiError(403, "Staff access required"));
  const roleName = req.staff.role?.name;
  if (roleName === ROLES.SUPER_ADMIN) return next();
  const granted = req.staff.role?.permissions || [];
  const missing = permissions.filter((p) => !granted.includes(p) && !granted.includes("*"));
  if (missing.length) {
    return next(new ApiError(403, `Missing permission(s): ${missing.join(", ")}`));
  }
  return next();
};

/**
 * Department scoping for managers/staff: staff may only act within their
 * assigned department (super-admin bypasses). Used on department-scoped
 * resources (tasks, production jobs).
 */
const requireDepartment = (param = "departmentId") => (req, res, next) => {
  if (!req.staff) return next(new ApiError(403, "Staff access required"));
  if (req.staff.role?.name === ROLES.SUPER_ADMIN) return next();
  const target = req.params[param] || req.body?.departmentId;
  if (target && String(req.staff.department?._id) !== String(target)) {
    return next(new ApiError(403, "Outside your department scope"));
  }
  return next();
};

module.exports = { requireRole, requirePermission, requireDepartment };
