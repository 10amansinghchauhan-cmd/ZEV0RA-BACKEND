# ZEVORA API Reference

Base URL: `/api/v1` · Auth: HttpOnly JWT cookies (or `Authorization: Bearer`) · All responses: `{ success, statusCode, message, data, meta? }`

## Auth — `/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/register` | — | Register customer (customers only) |
| POST | `/login` | — | Login (customer or staff) |
| POST | `/logout` | ✓ | Logout + revoke refresh token |
| POST | `/refresh` | cookie | Rotate session |
| GET | `/me` | ✓ | Current identity |
| POST | `/verify-email` | — | Verify email with token |
| POST | `/resend-verification` | — | Resend verification (generic response) |
| POST | `/forgot-password` | — | Request reset (15-min hashed token) |
| POST | `/reset-password` | — | Reset password |
| PUT | `/change-password` | ✓ | Change password |

## Users — `/users` (customer)

`GET /profile` · `PUT /profile` · `GET|POST /addresses` · `PUT|DELETE /addresses/:id` · `GET /orders` · `GET /rewards` · `GET /notifications` · `PATCH /notifications/:id/read`

## Admin — `/admin` (staff)

| Method | Endpoint | Permission |
|---|---|---|
| POST | `/staff` | Super Admin |
| GET | `/staff` | staff:manage |
| GET | `/staff/:id` | staff:manage |
| PUT | `/staff/:id` | Super Admin |
| PATCH | `/staff/:id/status` | Super Admin |
| POST | `/staff/:id/reset-password` | Super Admin |
| GET/POST | `/roles` | staff:manage / Super Admin |
| PUT | `/roles/:id` | Super Admin |
| GET/POST | `/departments` | staff:manage / Super Admin |
| POST/GET | `/tasks` | Super Admin, Manager |
| PATCH | `/tasks/:id` | assignee/manager/super |
| GET | `/audit-logs` | audit:view |

## Products — `/products`

Public: `GET /` (filters: `category`, `type`, `size`, `color`, `minPrice`, `maxPrice`, `search`, `sort=newest|popular|price-asc|price-desc`, `page`, `limit`) · `GET /featured` · `GET /bestsellers` · `GET /new-arrivals` · `GET /:idOrSlug`

Staff: `POST /` (product:create) · `PUT /:id` (product:update) · `DELETE /:id` (product:delete) · `PATCH /:id/stock` (inventory:manage)

## Categories — `/categories`

`GET /` (with product counts) · `GET /:id` · `POST /` · `PUT /:id` · `DELETE /:id` (staff: category:manage)

## Inventory — `/inventory` (staff: inventory:manage)

`GET /` (stock overview) · `GET /low-stock` · `GET|POST /raw-materials` · `PATCH /raw-materials/:id` · `GET /movements`

## Cart & Wishlist — `/cart`, `/wishlist` (customer)

Cart: `GET /` · `POST /items` · `PUT /items/:itemId` · `DELETE /items/:itemId` · `DELETE /`
Wishlist: `GET /` · `POST /:productId` · `DELETE /:productId`

## Orders — `/orders`

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/` | customer — create from cart |
| GET | `/my-orders` | customer |
| GET | `/:id` | owner or staff |
| GET | `/:id/invoice` | owner or staff |
| POST | `/:id/cancel` | customer (pre-production) |
| GET | `/track/:orderId` | public |
| GET | `/` | staff: order:view |
| PATCH | `/:id/status` | staff: order:update |

Order statuses: `placed → payment-verified → design-verification → production → quality-check → packed → shipped → delivered` (+ `cancelled`, `returned`).

## Designs — `/designs`

Customer: `POST /` (save editor JSON) · `GET /` (mine) · `GET /:id` · `PUT /:id` · `DELETE /:id` · `POST /:id/submit` · `POST /:id/like` · `POST /upload` (artwork → Cloudinary)
Public: `GET /community`
Staff: `GET /admin/queue` · `POST /:id/review` (design:review)

## Payments — `/payments`

`POST /create-order` · `POST /verify` · `POST /webhook` (Razorpay, raw body) · `GET /:orderId` · `POST /refund` (refund:process) · `GET /` (finance:view)

## Production — `/production` (staff: production:manage)

`POST /jobs` · `GET /jobs` · `GET /jobs/:id` · `PATCH /jobs/:id/status` · `POST /jobs/:id/quality-check`

## Shipping — `/shipping`

Public: `GET /track/:trackingId`
Staff (shipping:manage): `POST /` · `GET /` · `GET /:id` · `PATCH /:id/status`

## AI Studio — `/ai` (customer)

`GET /credits` · `POST /generate` · `POST /logo` · `POST /remove-background` (501 until wired) · `POST /enhance` (501) · `POST /image-to-design` (501) · `POST /quality-check` (501) · `POST /recommendations` (501)

## Support — `/support`

Customer: `POST /tickets` · `GET /tickets` · `GET /tickets/:id` · `POST /tickets/:id/messages` · `POST /returns` · `POST /refunds`
Staff (support:manage): `GET /admin/tickets` · `PATCH /admin/tickets/:id`

## Marketing — `/marketing`

Public/customer: `POST /newsletter/subscribe` · `GET /campaigns` · `GET /coupons` · `POST /validate-coupon` · `POST /referrals/track`
Admin: `POST|GET /admin/coupons` · `PUT|DELETE /admin/coupons/:id` · `POST|GET /admin/campaigns` · `DELETE /admin/campaigns/:id` · `POST|GET /admin/expenses`

## Analytics — `/analytics` (staff: analytics:view)

`GET /overview` (revenue vs estimated profit — never conflated) · `GET /sales` · `GET /products` · `GET /finance` · `GET /customers` · `GET /top-products`

## Errors

`{ success: false, statusCode, message, errors[] }` — 400 validation, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 429 rate-limited, 500 server error.
