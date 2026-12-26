const { z } = require("zod");
const { ORDER_STATUS, PAYMENT_METHODS } = require("../utils/constants");

const addressInput = z.object({
  name: z.string().min(2).max(80),
  phone: z.string().min(10).max(15),
  line1: z.string().min(3).max(200),
  line2: z.string().max(200).optional().default(""),
  city: z.string().min(2).max(60),
  state: z.string().max(60).optional().default(""),
  pinCode: z.string().min(4).max(10),
  country: z.string().max(60).optional().default("India"),
});

const createOrderSchema = z.object({
  address: addressInput,
  deliveryOption: z.enum(["standard", "express"]).optional().default("standard"),
  couponCode: z.string().max(40).optional().default(""),
  paymentMethod: z.enum(PAYMENT_METHODS).optional().default("upi"),
  notes: z.string().max(500).optional().default(""),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS),
  note: z.string().max(500).optional().default(""),
});

const cartItemSchema = z.object({
  productId: z.string().min(1),
  designId: z.string().optional(),
  size: z.string().max(10).optional().default("M"),
  color: z.string().max(30).optional().default(""),
  quantity: z.number().int().min(1).max(50).optional().default(1),
  isCustom: z.boolean().optional().default(false),
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().min(1).max(50),
});

const designSchema = z.object({
  title: z.string().max(120).optional().default("Untitled Design"),
  baseProductId: z.string().min(1),
  editorConfig: z.object({}).passthrough(),
  frontPreview: z.string().url().optional().default(""),
  backPreview: z.string().url().optional().default(""),
  sleevePreview: z.string().url().optional().default(""),
  artworkUrls: z.array(z.string().url()).max(10).optional().default([]),
  isPublic: z.boolean().optional().default(false),
});

const designReviewSchema = z.object({
  status: z.enum(["approved", "rejected", "production-ready"]),
  note: z.string().max(500).optional().default(""),
});

module.exports = {
  createOrderSchema, updateOrderStatusSchema, cartItemSchema,
  updateCartItemSchema, designSchema, designReviewSchema,
};
