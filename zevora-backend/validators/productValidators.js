const { z } = require("zod");

const productSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(5000).optional().default(""),
  category: z.string().min(1),
  type: z.string().max(40).optional().default("Regular"),
  price: z.number().positive(),
  discountPrice: z.number().positive().nullable().optional(),
  images: z.array(z.string().url()).max(8).optional(),
  sizes: z.array(z.string().max(10)).min(1).default(["S", "M", "L", "XL", "XXL"]),
  colors: z.array(z.string().max(30)).optional().default([]),
  fabric: z.string().max(120).optional().default(""),
  gsm: z.string().max(40).optional().default(""),
  stockQuantity: z.number().int().min(0).optional().default(0),
  sku: z.string().max(40).optional(),
  isActive: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
  isBestseller: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  tags: z.array(z.string().max(40)).max(20).optional().default([]),
});

const updateProductSchema = productSchema.partial();

const categorySchema = z.object({
  name: z.string().min(2).max(80),
  description: z.string().max(500).optional().default(""),
  image: z.string().url().optional().default(""),
  isActive: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

const stockAdjustSchema = z.object({
  quantity: z.number().int().min(1),
  reason: z.string().max(120).optional().default("restock"),
});

const rawMaterialSchema = z.object({
  name: z.string().min(2).max(120),
  sku: z.string().max(40).optional(),
  unit: z.string().max(20).optional().default("pcs"),
  quantity: z.number().min(0).optional().default(0),
  reorderLevel: z.number().min(0).optional().default(10),
  costPerUnit: z.number().min(0).optional().default(0),
  supplier: z.string().max(120).optional().default(""),
});

module.exports = { productSchema, updateProductSchema, categorySchema, stockAdjustSchema, rawMaterialSchema };
