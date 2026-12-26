# ZEVORA Backend

Production-ready Node.js + Express + MongoDB API for the ZEVORA premium AI-powered custom fashion platform.

> **You Imagine. We Create.**

---

## Architecture

```
zevora-backend/
├── config/          # env validation, DB connection, OpenAPI spec
├── controllers/     # HTTP layer only (request → service → response)
├── models/          # Mongoose schemas (24 domain models)
├── routes/          # route wiring with auth/RBAC/validation middleware
├── middleware/      # auth (JWT), RBAC, validation, upload, rate-limit, errors
├── services/        # business logic: orders, payments, AI, email, inventory…
├── validators/      # Zod request schemas
├── utils/           # ApiError/ApiResponse, tokens, pagination, constants
├── jobs/            # scheduled jobs (low-stock alerts)
├── scripts/         # seed script
├── tests/           # Jest + Supertest + in-memory MongoDB
└── docs/            # API reference, frontend integration, Postman collection
```

**Design rules enforced throughout:**
- Controllers never contain business logic — services own it.
- Every response uses `{ success, statusCode, message, data, meta? }`.
- Prices, stock, coupon discounts and customization charges are **always computed server-side**.
- Payment success is **never trusted from the frontend** — Razorpay signatures are verified with HMAC, webhooks are verified over the raw body, and `razorpayPaymentId` uniqueness makes processing idempotent.
- Public registration creates **customer accounts only**. Staff/manager accounts are created exclusively by Super Admin.
- Passwords are bcrypt-hashed; reset/verify tokens are stored hashed with short expiries.
- AI generation calls **real provider APIs** (OpenAI/Replicate) server-side; without keys it fails honestly with 503 — no mock AI.

---

## Quick start

```bash
cd zevora-backend
npm install
cp .env.example .env        # fill in MONGO_URI, JWT secrets, etc.
npm run seed                # roles, departments, Super Admin, catalogue, coupons
npm run dev                 # http://localhost:5000
```

- Health: `GET /health`
- API docs (Swagger): `GET /api-docs`
- API base: `/api/v1`

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with nodemon |
| `npm start` | Production server |
| `npm run seed` | Seed roles/departments/admin/catalogue |
| `npm test` | Run Jest test suite (in-memory MongoDB) |

## Auth model

- Access JWT (15 min) + refresh JWT (7 days, stored hashed for revocation).
- Delivered as **HttpOnly cookies** (`zevora_access`, `zevora_refresh`) — also accepts `Authorization: Bearer`.
- One login endpoint serves customers and staff; staff sessions carry role + permissions, re-loaded from DB on every request so deactivation is immediate.
- Rate limiting on auth (20/15 min), payments (30/10 min), AI (10/min).

## Roles & permissions

| Role | Key permissions |
|---|---|
| Super Admin | `*` (everything) |
| Manager | orders, design review, production, inventory, support, analytics, refunds |
| Design Staff | design:review, order:view |
| Production Staff | production:manage, inventory:manage, order:view |
| Warehouse Staff | inventory:manage, order:view |
| Shipping Staff | shipping:manage, order:view |
| Support Staff | support:manage, refunds, customers |
| Marketing Staff | marketing, coupons, content, analytics |

Permissions are enforced by `requirePermission()` middleware — never by the frontend.

## Order lifecycle

`placed → payment-verified → design-verification → production → quality-check → packed → shipped → delivered` (+ `cancelled` / `returned`)

Each order item stores a **price snapshot** so history never changes when catalogue prices change.

## Payments (Razorpay)

1. `POST /payments/create-order` → Razorpay order + key id
2. Frontend opens Razorpay Checkout
3. `POST /payments/verify` → server verifies HMAC signature + cross-checks amount/status with Razorpay
4. Webhook (`payment.captured` / `payment.failed` / `refund.*`) updates state idempotently

## AI Studio

- `POST /ai/generate` — text-to-design via OpenAI `dall-e-3` (or Replicate Flux).
- Credits deducted **only after successful generation**.
- Background removal / enhancement / image-to-design return honest `501` until a provider model is wired in `services/aiService.js`.

## Testing

```bash
npm test
```

Covers: registration/login, deactivated accounts, RBAC (customer vs staff vs super-admin), product CRUD + filters, cart stock validation, order creation with price snapshots, coupon math, oversell prevention, cancellation with stock restore, Razorpay signature verification, webhook rejection.

See `docs/API.md` for the full endpoint reference and `docs/FRONTEND_INTEGRATION.md` for wiring the existing React frontend.
