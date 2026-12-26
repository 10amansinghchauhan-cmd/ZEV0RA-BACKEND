const { z } = require("zod");

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  // Empty string or a valid 10–15 char phone; undefined defaults to "".
  phone: z.union([z.string().min(10).max(15), z.literal("")]).optional().default(""),
  password: z.string().min(6).max(128),
  // NOTE: role is intentionally NOT accepted — public registration is customer-only.
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const verifyEmailSchema = z.object({ token: z.string().min(8) });
const resendVerificationSchema = z.object({ email: z.string().email() });
const forgotPasswordSchema = z.object({ email: z.string().email() });
const resetPasswordSchema = z.object({
  token: z.string().min(8),
  password: z.string().min(6).max(128),
});
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6).max(128),
});

const addressSchema = z.object({
  label: z.string().max(30).optional().default("Home"),
  name: z.string().min(2).max(80),
  phone: z.string().min(10).max(15),
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional().default(""),
  city: z.string().min(2).max(60),
  state: z.string().max(60).optional().default(""),
  pinCode: z.string().min(4).max(10),
  country: z.string().max(60).optional().default("India"),
  isDefault: z.boolean().optional().default(false),
});

const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().min(10).max(15).optional(),
  avatar: z.string().url().optional(),
});

module.exports = {
  registerSchema, loginSchema, verifyEmailSchema, resendVerificationSchema,
  forgotPasswordSchema, resetPasswordSchema, changePasswordSchema,
  addressSchema, updateProfileSchema,
};
