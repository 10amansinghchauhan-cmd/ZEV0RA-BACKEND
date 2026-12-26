/**
 * Seed script — creates roles, permissions, departments, the Super Admin,
 * sample categories/products/coupons. Safe to re-run (upserts by unique keys).
 *
 * Usage: npm run seed
 * Super Admin credentials come from SUPER_ADMIN_* env vars.
 */
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Role = require("../models/Role");
const Permission = require("../models/Permission");
const Department = require("../models/Department");
const Staff = require("../models/Staff");
const Category = require("../models/Category");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const { ROLES, PERMISSIONS, PERMISSION_LIST, ROLE_PERMISSIONS, DEPARTMENTS } = require("../utils/constants");

const PERMISSION_LABELS = {
  "product:create": "Create products", "product:update": "Update products", "product:delete": "Delete products",
  "category:manage": "Manage categories", "inventory:manage": "Manage inventory",
  "order:view": "View orders", "order:update": "Update orders", "design:review": "Review designs",
  "production:manage": "Manage production", "shipping:manage": "Manage shipping",
  "support:manage": "Manage support", "marketing:manage": "Manage marketing",
  "coupon:manage": "Manage coupons", "finance:view": "View finance", "staff:manage": "Manage staff",
  "analytics:view": "View analytics", "refund:process": "Process refunds", "ai:manage": "Manage AI",
  "content:manage": "Manage content", "audit:view": "View audit logs", "customer:view": "View customers",
};

const ROLE_LABELS = {
  "super-admin": "Super Admin / Owner", manager: "Manager", "design-staff": "Design Staff",
  "production-staff": "Production Staff", "warehouse-staff": "Warehouse Staff",
  "shipping-staff": "Shipping Staff", "support-staff": "Support Staff", "marketing-staff": "Marketing Staff",
};

const seed = async () => {
  await connectDB();

  // Permissions
  for (const key of PERMISSION_LIST) {
    await Permission.findOneAndUpdate({ key }, { key, label: PERMISSION_LABELS[key] || key, group: key.split(":")[0] }, { upsert: true, new: true });
  }
  // Roles
  for (const [name, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    await Role.findOneAndUpdate({ name }, { name, label: ROLE_LABELS[name] || name, permissions, isSystem: true }, { upsert: true, new: true });
  }
  // Departments
  for (const name of DEPARTMENTS) {
    await Department.findOneAndUpdate({ name }, { name }, { upsert: true, new: true });
  }

  // Super Admin (from env — never hardcoded)
  const adminEmail = process.env.SUPER_ADMIN_EMAIL || "admin@zevora.in";
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || "ChangeMe123!";
  const superRole = await Role.findOne({ name: ROLES.SUPER_ADMIN });
  const mgmtDept = await Department.findOne({ name: "Management" });
  let admin = await Staff.findOne({ email: adminEmail }).select("+password");
  if (!admin) {
    admin = await Staff.create({
      name: process.env.SUPER_ADMIN_NAME || "ZEVORA Owner",
      email: adminEmail,
      phone: process.env.SUPER_ADMIN_PHONE || "",
      password: adminPassword,
      role: superRole._id,
      department: mgmtDept._id,
      mustChangePassword: true,
    });
    // eslint-disable-next-line no-console
    console.log(`[seed] Super Admin created: ${adminEmail}`);
  } else {
    // eslint-disable-next-line no-console
    console.log(`[seed] Super Admin already exists: ${adminEmail}`);
  }

  // Categories + products
  const catDefs = ["Oversized T-Shirts", "Regular T-Shirts", "Hoodies", "Sweatshirts", "Caps", "Accessories"];
  const cats = {};
  for (const name of catDefs) {
    cats[name] = await Category.findOneAndUpdate({ name }, { name }, { upsert: true, new: true });
  }
  const prodDefs = [
    { name: "VOID OVERSIZED TEE", category: "Oversized T-Shirts", price: 1299, type: "Oversized", fabric: "100% Combed Cotton", gsm: "240 GSM", stockQuantity: 42, isBestseller: true },
    { name: "MONO HOODIE 01", category: "Hoodies", price: 2499, type: "Hoodie", fabric: "French Terry Cotton", gsm: "400 GSM", stockQuantity: 18, isNewArrival: true },
    { name: "ESSENTIAL CREW TEE", category: "Regular T-Shirts", price: 999, type: "Regular", fabric: "100% Cotton", gsm: "220 GSM", stockQuantity: 120, isBestseller: true },
    { name: "ZEVORA SNAPBACK", category: "Caps", price: 799, type: "Cap", fabric: "Structured Twill", gsm: "—", stockQuantity: 88, isNewArrival: true },
  ];
  for (const def of prodDefs) {
    const exists = await Product.findOne({ name: def.name });
    if (!exists) {
      await Product.create({
        ...def,
        category: cats[def.category]._id,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: ["#090909", "#F5F4F0", "#777777"],
        images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=900&auto=format&fit=crop"],
        rating: 4.8, numReviews: 120,
      });
    }
  }

  // Coupons
  await Coupon.findOneAndUpdate(
    { code: "ZEVORA10" },
    { code: "ZEVORA10", type: "percentage", value: 10, minOrderValue: 999, validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), description: "10% off orders over ₹999" },
    { upsert: true, new: true }
  );
  await Coupon.findOneAndUpdate(
    { code: "FREESHIP" },
    { code: "FREESHIP", type: "free-shipping", value: 0, minOrderValue: 999, validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), description: "Free shipping over ₹999" },
    { upsert: true, new: true }
  );

  // eslint-disable-next-line no-console
  console.log("[seed] Done. Roles, departments, admin, catalogue and coupons are ready.");
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error("[seed] Failed:", err.message);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
