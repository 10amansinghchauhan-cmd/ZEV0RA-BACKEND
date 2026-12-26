# Frontend Integration Plan

The existing React frontend (`src/`) currently uses mock data via Zustand (`src/store.ts`, `src/data.ts`). **No frontend files were modified.** This document maps every page to its backend endpoints so the frontend can be wired incrementally.

## 1. API client (add to frontend — new file, no existing code changed)

Create `src/services/api.ts`:

```ts
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export async function api(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include", // HttpOnly cookies
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data.data;
}
```

Then replace mock calls in `src/store.ts` (cart/wishlist/user) and page components with `api()` calls. The Zustand store shape already matches the API responses closely.

## 2. Page → endpoint mapping

| Frontend page | Endpoints |
|---|---|
| Home (categories, new arrivals, bestsellers) | `GET /categories`, `GET /products/new-arrivals`, `GET /products/bestsellers`, `GET /marketing/campaigns` |
| Shop (filters/sort/search) | `GET /products?category=&size=&color=&minPrice=&maxPrice=&search=&sort=` |
| Product detail | `GET /products/:idOrSlug`, `POST /cart/items`, `POST /wishlist/:productId` |
| Customize studio | `POST /designs` (save editor JSON), `POST /designs/upload` (artwork), `POST /designs/:id/submit`, `POST /cart/items` (isCustom) |
| AI Studio | `GET /ai/credits`, `POST /ai/generate`, `POST /ai/logo` → then `POST /designs` with returned URL |
| Community | `GET /designs/community`, `POST /designs/:id/like` |
| Login / Register / Verify / Forgot / Reset | `POST /auth/login`, `/auth/register`, `/auth/verify-email`, `/auth/forgot-password`, `/auth/reset-password` |
| Account (10 tabs) | `GET /users/profile`, `/users/orders`, `/designs`, `/wishlist`, `/users/addresses`, `/users/rewards`, `/marketing/coupons`, `/support/tickets` |
| Cart | `GET /cart`, `PUT /cart/items/:id`, `DELETE /cart/items/:id`, `POST /marketing/validate-coupon` |
| Checkout | `POST /orders` → `POST /payments/create-order` → Razorpay Checkout → `POST /payments/verify` |
| Tracking | `GET /orders/track/:orderId`, `GET /shipping/track/:trackingId` |
| Admin console | `GET /analytics/overview`, `/admin/staff`, `/products`, `/orders`, `/inventory`, `/production/jobs`, `/shipping`, `/support/admin/tickets`, `/marketing/admin/*` |

## 3. Checkout flow (Razorpay)

1. `POST /orders` with address + coupon → returns order with server-computed total.
2. `POST /payments/create-order` with `orderId` → returns `{ razorpayOrderId, amount, keyId }`.
3. Open Razorpay Checkout with `key`, `order_id`, `amount`, `currency`.
4. On success callback, `POST /payments/verify` with `{ razorpayOrderId, razorpayPaymentId, razorpaySignature }`.
5. Webhook confirms independently — the UI should poll `GET /payments/:orderId` or rely on the verify response.

## 4. Auth flow

- Login/register set HttpOnly cookies — the frontend never sees tokens.
- `GET /auth/me` on app boot restores the session (customer vs staff + permissions).
- Staff see admin routes only when `me.kind === "staff"` — but the backend enforces permissions regardless.

## 5. CORS / cookies in production

Backend env: `CORS_ORIGINS=https://<vercel-domain>`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`.
Frontend env: `VITE_API_URL=https://<render-domain>/api/v1`.
