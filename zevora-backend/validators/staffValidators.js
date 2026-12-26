const { z } = require("zod");
const { PERMISSION_LIST } = require("../utils/constants");

const createStaffSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.union([z.string().min(10).max(15), z.literal("")]).optional().default(""),
  password: z.string().min(8).max(128),
  roleId: z.string().min(1),
  departmentId: z.string().min(1),
  managerId: z.string().optional().nullable(),
});

const updateStaffSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().min(10).max(15).optional(),
  roleId: z.string().min(1).optional(),
  departmentId: z.string().min(1).optional(),
  managerId: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

const createRoleSchema = z.object({
  name: z.string().min(2).max(60),
  label: z.string().min(2).max(80),
  description: z.string().max(300).optional().default(""),
  permissions: z.array(z.string()).max(50).default([]),
});

const updateRoleSchema = createRoleSchema.partial();

const createDepartmentSchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(300).optional().default(""),
  headId: z.string().optional().nullable(),
});

const createTaskSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(1000).optional().default(""),
  departmentId: z.string().min(1),
  assignedTo: z.string().optional().nullable(),
  dueAt: z.string().datetime().optional().nullable(),
});

const createCouponSchema = z.object({
  code: z.string().min(3).max(40),
  type: z.enum(["percentage", "flat", "free-shipping"]),
  value: z.number().min(0),
  maxDiscount: z.number().min(0).nullable().optional(),
  minOrderValue: z.number().min(0).optional().default(0),
  usageLimit: z.number().int().min(1).nullable().optional(),
  perUserLimit: z.number().int().min(1).optional().default(1),
  validUntil: z.string().datetime(),
  description: z.string().max(300).optional().default(""),
});

const createCampaignSchema = z.object({
  title: z.string().min(2).max(120),
  subtitle: z.string().max(300).optional().default(""),
  image: z.string().url().optional().default(""),
  link: z.string().max(300).optional().default("/shop"),
  placement: z.string().max(40).optional().default("hero"),
  endsAt: z.string().datetime().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

const createTicketSchema = z.object({
  subject: z.string().min(3).max(200),
  category: z.enum(["general", "order", "return", "refund", "complaint", "design"]).optional().default("general"),
  priority: z.enum(["low", "medium", "high"]).optional().default("medium"),
  orderId: z.string().optional().nullable(),
  message: z.string().min(3).max(2000),
});

const createExpenseSchema = z.object({
  category: z.enum(["production", "packaging", "shipping", "staff", "marketing", "operations", "other"]),
  description: z.string().min(2).max(300),
  amount: z.number().positive(),
  date: z.string().datetime().optional(),
  receiptUrl: z.string().url().optional().default(""),
});

module.exports = {
  createStaffSchema, updateStaffSchema, createRoleSchema, updateRoleSchema,
  createDepartmentSchema, createTaskSchema, createCouponSchema,
  createCampaignSchema, createTicketSchema, createExpenseSchema, PERMISSION_LIST,
};
