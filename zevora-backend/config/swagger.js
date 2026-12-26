/**
 * OpenAPI 3.0 specification (served at /api-docs).
 * Covers the core surface; see docs/API.md for the full endpoint reference.
 */
const config = require("./env");

const spec = {
  openapi: "3.0.0",
  info: {
    title: "ZEVORA API",
    version: "1.0.0",
    description:
      "Premium AI-powered custom fashion platform. Auth via HttpOnly JWT cookies (or Bearer token). All responses use { success, message, data }.",
  },
  servers: [{ url: `http://localhost:${config.port}${config.apiPrefix}`, description: "Local" }],
  tags: [
    { name: "Auth" }, { name: "Users" }, { name: "Admin" }, { name: "Products" },
    { name: "Categories" }, { name: "Inventory" }, { name: "Cart" }, { name: "Wishlist" },
    { name: "Orders" }, { name: "Designs" }, { name: "Payments" }, { name: "Production" },
    { name: "Shipping" }, { name: "AI Studio" }, { name: "Support" }, { name: "Marketing" },
    { name: "Analytics" },
  ],
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register customer account (customers only — never staff/admin)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "email", "password"],
                properties: {
                  name: { type: "string" },
                  email: { type: "string", format: "email" },
                  phone: { type: "string" },
                  password: { type: "string", format: "password" },
                },
              },
            },
          },
        },
        responses: {
          "201": { description: "Created — verification email sent" },
          "400": { description: "Validation / duplicate" },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login (customer or staff). Sets HttpOnly JWT cookies.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: { email: { type: "string" }, password: { type: "string" } },
              },
            },
          },
        },
        responses: {
          "200": { description: "Logged in" },
          "401": { description: "Invalid credentials" },
          "403": { description: "Account deactivated" },
        },
      },
    },
    "/auth/logout": {
      post: { tags: ["Auth"], summary: "Logout + revoke refresh token", responses: { "200": { description: "Logged out" } } },
    },
    "/auth/me": {
      get: { tags: ["Auth"], summary: "Current session identity", responses: { "200": { description: "Identity" }, "401": { description: "Unauthenticated" } } },
    },
    "/auth/forgot-password": {
      post: { tags: ["Auth"], summary: "Request password reset (hashed token, 15 min)", responses: { "200": { description: "Reset email sent (always generic)" } } },
    },
    "/auth/reset-password": {
      post: { tags: ["Auth"], summary: "Reset password with token", responses: { "200": { description: "Password reset" } } },
    },
    "/products": {
      get: {
        tags: ["Products"],
        summary: "List products (filters: category, size, color, minPrice, maxPrice, search, sort, page, limit)",
        parameters: [
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "sort", in: "query", schema: { type: "string", enum: ["newest", "popular", "price-asc", "price-desc"] } },
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
        ],
        responses: { "200": { description: "Paginated products" } },
      },
      post: {
        tags: ["Products"],
        summary: "Create product (staff: product:create)",
        responses: { "201": { description: "Created" }, "403": { description: "Forbidden" } },
      },
    },
    "/products/{idOrSlug}": {
      get: {
        tags: ["Products"],
        summary: "Product by id or slug",
        parameters: [{ name: "idOrSlug", in: "path", required: true, schema: { type: "string" } }],
        responses: { "200": { description: "Product" }, "404": { description: "Not found" } },
      },
      put: { tags: ["Products"], summary: "Update product (staff: product:update)", responses: { "200": { description: "Updated" } } },
      delete: { tags: ["Products"], summary: "Delete product (staff: product:delete)", responses: { "200": { description: "Deleted" } } },
    },
    "/cart/items": {
      post: { tags: ["Cart"], summary: "Add item (server validates price & stock)", responses: { "200": { description: "Cart updated" } } },
    },
    "/orders": {
      post: { tags: ["Orders"], summary: "Create order from cart (server-side pricing + price snapshot)", responses: { "201": { description: "Order created" } } },
      get: { tags: ["Orders"], summary: "Admin: list all orders", responses: { "200": { description: "Orders" } } },
    },
    "/orders/my-orders": {
      get: { tags: ["Orders"], summary: "Customer order history", responses: { "200": { description: "Orders" } } },
    },
    "/payments/create-order": {
      post: { tags: ["Payments"], summary: "Create Razorpay order for a ZEVORA order", responses: { "200": { description: "Razorpay order + key id" } } },
    },
    "/payments/verify": {
      post: { tags: ["Payments"], summary: "Verify Razorpay signature server-side (never trust frontend)", responses: { "200": { description: "Payment verified" }, "400": { description: "Invalid signature" } } },
    },
    "/payments/webhook": {
      post: { tags: ["Payments"], summary: "Razorpay webhook (raw body, signature-verified, idempotent)", responses: { "200": { description: "Processed" } } },
    },
    "/designs": {
      post: { tags: ["Designs"], summary: "Save custom design (editor JSON + previews)", responses: { "201": { description: "Saved" } } },
      get: { tags: ["Designs"], summary: "My designs", responses: { "200": { description: "Designs" } } },
    },
    "/ai/generate": {
      post: {
        tags: ["AI Studio"],
        summary: "Text-to-design generation (credit-metered, real provider API)",
        responses: {
          "200": { description: "Generated artwork" },
          "402": { description: "Insufficient credits" },
          "503": { description: "AI provider not configured" },
        },
      },
    },
    "/admin/staff": {
      post: { tags: ["Admin"], summary: "Create staff/manager (Super Admin only — no public staff registration)", responses: { "201": { description: "Staff created" } } },
      get: { tags: ["Admin"], summary: "List staff", responses: { "200": { description: "Staff" } } },
    },
    "/analytics/overview": {
      get: { tags: ["Analytics"], summary: "Revenue, orders, profit estimate, refunds (admin)", responses: { "200": { description: "Analytics" } } },
    },
  },
  components: {
    securitySchemes: {
      cookieAuth: { type: "apiKey", in: "cookie", name: "zevora_access" },
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  security: [{ cookieAuth: [] }, { bearerAuth: [] }],
};

module.exports = spec;
