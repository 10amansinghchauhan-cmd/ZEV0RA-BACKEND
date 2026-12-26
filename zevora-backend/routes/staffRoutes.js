const express = require("express");
const staff = require("../controllers/staffController");
const validate = require("../middleware/validate");
const { authenticate, requireStaff } = require("../middleware/auth");
const { requireRole, requirePermission } = require("../middleware/rbac");
const { PERMISSIONS, ROLES } = require("../utils/constants");
const v = require("../validators/staffValidators");

const router = express.Router();

router.use(authenticate, requireStaff);

// Staff management — Super Admin only
router.post("/staff", requireRole(ROLES.SUPER_ADMIN), validate({ body: v.createStaffSchema }), staff.createStaff);
router.get("/staff", requirePermission(PERMISSIONS.STAFF_MANAGE), staff.listStaff);
router.get("/staff/:id", requirePermission(PERMISSIONS.STAFF_MANAGE), staff.getStaff);
router.put("/staff/:id", requireRole(ROLES.SUPER_ADMIN), validate({ body: v.updateStaffSchema }), staff.updateStaff);
router.patch("/staff/:id/status", requireRole(ROLES.SUPER_ADMIN), staff.updateStaffStatus);
router.post("/staff/:id/reset-password", requireRole(ROLES.SUPER_ADMIN), staff.resetStaffPassword);

// Roles & departments — Super Admin
router.get("/roles", requirePermission(PERMISSIONS.STAFF_MANAGE), staff.listRoles);
router.post("/roles", requireRole(ROLES.SUPER_ADMIN), validate({ body: v.createRoleSchema }), staff.createRole);
router.put("/roles/:id", requireRole(ROLES.SUPER_ADMIN), validate({ body: v.updateRoleSchema }), staff.updateRole);
router.get("/departments", requirePermission(PERMISSIONS.STAFF_MANAGE), staff.listDepartments);
router.post("/departments", requireRole(ROLES.SUPER_ADMIN), validate({ body: v.createDepartmentSchema }), staff.createDepartment);

// Tasks — managers & super admin assign; assignees update their own
router.post("/tasks", requireRole(ROLES.SUPER_ADMIN, ROLES.MANAGER), validate({ body: v.createTaskSchema }), staff.createTask);
router.get("/tasks", staff.listTasks);
router.patch("/tasks/:id", staff.updateTask);

// Audit logs — Super Admin
router.get("/audit-logs", requirePermission(PERMISSIONS.AUDIT_VIEW), staff.listAuditLogs);

module.exports = router;
