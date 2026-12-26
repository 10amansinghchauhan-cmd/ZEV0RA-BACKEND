/**
 * Domain constants — single source of truth for enums, roles, permissions.
 */

const ROLES = {
  SUPER_ADMIN: "super-admin",
  MANAGER: "manager",
  DESIGN_STAFF: "design-staff",
  PRODUCTION_STAFF: "production-staff",
  WAREHOUSE_STAFF: "warehouse-staff",
  SHIPPING_STAFF: "shipping-staff",
  SUPPORT_STAFF: "support-staff",
  MARKETING_STAFF: "marketing-staff",
};

const PERMISSIONS = {
  PRODUCT_CREATE: "product:create",
  PRODUCT_UPDATE: "product:update",
  PRODUCT_DELETE: "product:delete",
  CATEGORY_MANAGE: "category:manage",
  INVENTORY_MANAGE: "inventory:manage",
  ORDER_VIEW: "order:view",
  ORDER_UPDATE: "order:update",
  DESIGN_REVIEW: "design:review",
  PRODUCTION_MANAGE: "production:manage",
  SHIPPING_MANAGE: "shipping:manage",
  SUPPORT_MANAGE: "support:manage",
  MARKETING_MANAGE: "marketing:manage",
  COUPON_MANAGE: "coupon:manage",
  FINANCE_VIEW: "finance:view",
  STAFF_MANAGE: "staff:manage",
  ANALYTICS_VIEW: "analytics:view",
  REFUND_PROCESS: "refund:process",
  AI_MANAGE: "ai:manage",
  CONTENT_MANAGE: "content:manage",
  AUDIT_VIEW: "audit:view",
  CUSTOMER_VIEW: "customer:view",
};

const PERMISSION_LIST = Object.values(PERMISSIONS);

/** Default permission sets per role (Super Admin gets wildcard). */
const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: ["*"],
  [ROLES.MANAGER]: [
    PERMISSIONS.ORDER_VIEW, PERMISSIONS.ORDER_UPDATE, PERMISSIONS.DESIGN_REVIEW,
    PERMISSIONS.PRODUCTION_MANAGE, PERMISSIONS.INVENTORY_MANAGE, PERMISSIONS.SUPPORT_MANAGE,
    PERMISSIONS.ANALYTICS_VIEW, PERMISSIONS.CUSTOMER_VIEW, PERMISSIONS.REFUND_PROCESS,
  ],
  [ROLES.DESIGN_STAFF]: [PERMISSIONS.DESIGN_REVIEW, PERMISSIONS.ORDER_VIEW],
  [ROLES.PRODUCTION_STAFF]: [PERMISSIONS.PRODUCTION_MANAGE, PERMISSIONS.ORDER_VIEW, PERMISSIONS.INVENTORY_MANAGE],
  [ROLES.WAREHOUSE_STAFF]: [PERMISSIONS.INVENTORY_MANAGE, PERMISSIONS.ORDER_VIEW],
  [ROLES.SHIPPING_STAFF]: [PERMISSIONS.SHIPPING_MANAGE, PERMISSIONS.ORDER_VIEW],
  [ROLES.SUPPORT_STAFF]: [PERMISSIONS.SUPPORT_MANAGE, PERMISSIONS.ORDER_VIEW, PERMISSIONS.REFUND_PROCESS, PERMISSIONS.CUSTOMER_VIEW],
  [ROLES.MARKETING_STAFF]: [PERMISSIONS.MARKETING_MANAGE, PERMISSIONS.COUPON_MANAGE, PERMISSIONS.CONTENT_MANAGE, PERMISSIONS.ANALYTICS_VIEW],
};

const ORDER_STATUS = [
  "placed", "payment-verified", "design-verification", "production",
  "quality-check", "packed", "shipped", "delivered", "cancelled", "returned",
];

const PAYMENT_STATUS = ["pending", "paid", "failed", "refunded", "partially-refunded", "cod-pending"];

const DESIGN_STATUS = ["draft", "submitted", "under-review", "approved", "rejected", "production-ready"];

const PRODUCTION_STATUS = ["queued", "printing", "quality-check", "rework", "completed", "rejected"];

const SHIPMENT_STATUS = ["pending", "dispatched", "in-transit", "out-for-delivery", "delivered", "returned"];

const TICKET_STATUS = ["open", "in-progress", "resolved", "closed"];

const PAYMENT_METHODS = ["upi", "card", "netbanking", "wallet", "cod"];

const COUPON_TYPES = ["percentage", "flat", "free-shipping"];

const DEPARTMENTS = ["Design", "Production", "Warehouse", "Shipping", "Support", "Marketing", "Management"];

module.exports = {
  ROLES, PERMISSIONS, PERMISSION_LIST, ROLE_PERMISSIONS,
  ORDER_STATUS, PAYMENT_STATUS, DESIGN_STATUS, PRODUCTION_STATUS,
  SHIPMENT_STATUS, TICKET_STATUS, PAYMENT_METHODS, COUPON_TYPES, DEPARTMENTS,
};
