const crypto = require("crypto");
const Staff = require("../models/Staff");
const Role = require("../models/Role");
const Department = require("../models/Department");
const AuditLog = require("../models/AuditLog");
const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getPagination, buildMeta } = require("../utils/pagination");
const { logAudit } = require("../services/auditService");
const { notifyStaff, emailService } = require("../services/notificationService");
const { ROLES } = require("../utils/constants");

/**
 * Super Admin staff management. There is NO public staff registration —
 * every staff/manager account originates here, created by Super Admin.
 * Staff can never grant themselves permissions (role changes require
 * Super Admin + are audit-logged).
 */

const populateStaff = (q) => q.populate("role").populate("department").populate("manager", "name");

// POST /admin/staff — create staff/manager (Super Admin only)
const createStaff = asyncHandler(async (req, res) => {
  const { name, email, phone, password, roleId, departmentId, managerId } = req.validated.body;

  const [role, department] = await Promise.all([Role.findById(roleId), Department.findById(departmentId)]);
  if (!role) throw new ApiError(400, "Role not found");
  if (!department) throw new ApiError(400, "Department not found");
  if (await Staff.findOne({ email: email.toLowerCase() })) throw new ApiError(409, "Staff email already exists");

  const staff = await Staff.create({
    name, email: email.toLowerCase(), phone, password,
    role: roleId, department: departmentId, manager: managerId || null,
    mustChangePassword: true,
  });

  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "staff.create", entity: "Staff", entityId: staff._id, details: { role: role.name, department: department.name }, req });
  await emailService.staffWelcome(staff, password);

  const created = await populateStaff(Staff.findById(staff._id));
  new ApiResponse(201, { staff: created.toSafeJSON() }, "Staff account created").send(res);
});

// GET /admin/staff — list staff
const listStaff = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.department) filter.department = req.query.department;
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) filter.name = { $regex: req.query.search, $options: "i" };
  const [staff, total] = await Promise.all([
    populateStaff(Staff.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Staff.countDocuments(filter),
  ]);
  new ApiResponse(200, { staff: staff.map((s) => s.toSafeJSON()) }, "Staff", buildMeta(total, page, limit)).send(res);
});

// GET /admin/staff/:id
const getStaff = asyncHandler(async (req, res) => {
  const staff = await populateStaff(Staff.findById(req.params.id));
  if (!staff) throw new ApiError(404, "Staff not found");
  new ApiResponse(200, { staff: staff.toSafeJSON() }, "Staff").send(res);
});

// PUT /admin/staff/:id — edit details / reassign role & department
const updateStaff = asyncHandler(async (req, res) => {
  const updates = { ...req.validated.body };
  if (updates.roleId) updates.role = updates.roleId;
  if (updates.departmentId) updates.department = updates.departmentId;
  delete updates.roleId; delete updates.departmentId;

  const staff = await Staff.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!staff) throw new ApiError(404, "Staff not found");
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "staff.update", entity: "Staff", entityId: staff._id, details: updates, req });
  const updated = await populateStaff(Staff.findById(staff._id));
  new ApiResponse(200, { staff: updated.toSafeJSON() }, "Staff updated").send(res);
});

// PATCH /admin/staff/:id/status — activate / deactivate
const updateStaffStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== "boolean") throw new ApiError(400, "isActive (boolean) is required");
  if (String(req.params.id) === String(req.staff._id)) throw new ApiError(400, "You cannot deactivate your own account");
  const staff = await Staff.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
  if (!staff) throw new ApiError(404, "Staff not found");
  if (!isActive) staff.refreshTokens = []; // revoke sessions immediately
  await staff.save();
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "staff.status", entity: "Staff", entityId: staff._id, details: { isActive }, req });
  new ApiResponse(200, { staff: staff.toSafeJSON() }, isActive ? "Account activated" : "Account deactivated").send(res);
});

// POST /admin/staff/:id/reset-password — issue temporary password
const resetStaffPassword = asyncHandler(async (req, res) => {
  const temp = crypto.randomBytes(6).toString("hex");
  const staff = await Staff.findById(req.params.id).select("+password");
  if (!staff) throw new ApiError(404, "Staff not found");
  staff.password = temp; // hashed by pre-save hook
  staff.mustChangePassword = true;
  staff.refreshTokens = [];
  await staff.save();
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "staff.reset-password", entity: "Staff", entityId: staff._id, req });
  await emailService.staffWelcome(staff, temp);
  new ApiResponse(200, {}, "Temporary password sent to staff email").send(res);
});

// GET /admin/roles
const listRoles = asyncHandler(async (req, res) => {
  const roles = await Role.find().sort({ name: 1 });
  new ApiResponse(200, { roles }, "Roles").send(res);
});

// POST /admin/roles
const createRole = asyncHandler(async (req, res) => {
  const role = await Role.create(req.validated.body);
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "role.create", entity: "Role", entityId: role._id, req });
  new ApiResponse(201, { role }, "Role created").send(res);
});

// PUT /admin/roles/:id
const updateRole = asyncHandler(async (req, res) => {
  const role = await Role.findByIdAndUpdate(req.params.id, req.validated.body, { new: true, runValidators: true });
  if (!role) throw new ApiError(404, "Role not found");
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "role.update", entity: "Role", entityId: role._id, details: req.validated.body, req });
  new ApiResponse(200, { role }, "Role updated").send(res);
});

// GET /admin/departments
const listDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().populate("head", "name").sort({ name: 1 });
  new ApiResponse(200, { departments }, "Departments").send(res);
});

// POST /admin/departments
const createDepartment = asyncHandler(async (req, res) => {
  const { name, description, headId } = req.validated.body;
  const dept = await Department.create({ name, description, head: headId || null });
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "department.create", entity: "Department", entityId: dept._id, req });
  new ApiResponse(201, { department: dept }, "Department created").send(res);
});

// GET /admin/audit-logs
const listAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.action) filter.action = req.query.action;
  if (req.query.actorId) filter.actorId = req.query.actorId;
  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  new ApiResponse(200, { logs }, "Audit logs", buildMeta(total, page, limit)).send(res);
});

// POST /admin/tasks — manager assigns task
const createTask = asyncHandler(async (req, res) => {
  const { title, description, departmentId, assignedTo, dueAt } = req.validated.body;
  const task = await Task.create({
    title, description, department: departmentId,
    assignedTo: assignedTo || null, assignedBy: req.staff._id, dueAt: dueAt || null,
  });
  if (assignedTo) {
    const staff = await Staff.findById(assignedTo);
    if (staff) {
      await notifyStaff(staff._id, "task.assigned", "New task assigned", title, "/admin");
      await emailService.staffTask(staff, task);
    }
  }
  await logAudit({ actorId: req.staff._id, actorEmail: req.staff.email, action: "task.create", entity: "Task", entityId: task._id, req });
  new ApiResponse(201, { task }, "Task created").send(res);
});

// GET /admin/tasks
const listTasks = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.department) filter.department = req.query.department;
  if (req.query.status) filter.status = req.query.status;
  const [tasks, total] = await Promise.all([
    Task.find(filter).populate("assignedTo", "name").populate("department", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);
  new ApiResponse(200, { tasks }, "Tasks", buildMeta(total, page, limit)).send(res);
});

// PATCH /admin/tasks/:id — update status (staff can update own tasks)
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, "Task not found");
  const isSuper = req.staff.role?.name === ROLES.SUPER_ADMIN;
  const isManager = req.staff.role?.name === ROLES.MANAGER;
  const isAssignee = String(task.assignedTo) === String(req.staff._id);
  if (!isSuper && !isManager && !isAssignee) throw new ApiError(403, "Not authorized for this task");
  if (req.body.status) task.status = req.body.status;
  if (task.status === "completed") task.completedAt = new Date();
  await task.save();
  new ApiResponse(200, { task }, "Task updated").send(res);
});

module.exports = {
  createStaff, listStaff, getStaff, updateStaff, updateStaffStatus, resetStaffPassword,
  listRoles, createRole, updateRole, listDepartments, createDepartment,
  listAuditLogs, createTask, listTasks, updateTask,
};
