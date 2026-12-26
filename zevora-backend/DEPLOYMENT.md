# ZEVORA Backend — Deployment Guide

## 1. MongoDB Atlas

1. Create a cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) (free tier OK to start).
2. **Database Access**: create a user (e.g. `zevora_user`) with read/write on the `zevora` database.
3. **Network Access**: allow `0.0.0.0/0` for Render (or add Render's IP ranges).
4. Copy the connection string into `MONGO_URI`:
   `mongodb+srv://zevora_user:<password>@<cluster>/zevora?retryWrites=true&w=majority`
5. Atlas provides a replica set, so multi-document transactions are available if you later wrap order creation in a session.

**Backups**: Atlas free tier includes automated backups on M10+; for M0, enable **Database Backups** when upgrading, or export with `mongodump` on a schedule:
```bash
mongodump --uri="$MONGO_URI" --out=./backups/$(date +%F)
```

## 2. Environment variables

Copy `.env.example` to `.env` (local) or set them in Render's dashboard (production). **Never commit `.env`.**

Required in production: `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET` (the server exits at boot if these are missing).

Generate secrets:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 3. Render deployment

1. Push the repo to GitHub.
2. Render → **New → Web Service** → select the repo.
3. Settings:
   - **Root Directory**: `zevora-backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health`
4. Add all environment variables from `.env.example` in Render's Environment tab.
5. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none` (cross-site cookies for Vercel frontend), and `CORS_ORIGINS` to your Vercel domain, e.g. `https://zevora.vercel.app`.
6. Deploy, then run the seed once:
   ```bash
   # locally, pointing at the Atlas URI:
   npm run seed
   ```
   This creates the Super Admin from `SUPER_ADMIN_*` env vars. Change the password immediately after first login.

## 4. Cloudinary

Create a cloud at [cloudinary.com](https://cloudinary.com), then set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (or `CLOUDINARY_URL`).

## 5. Razorpay

1. Create a Razorpay account and copy **Key ID / Key Secret** into env.
2. Dashboard → Settings → Webhooks → add:
   - URL: `https://<your-render-domain>/api/v1/payments/webhook`
   - Secret: generate one and set `RAZORPAY_WEBHOOK_SECRET`
   - Events: `payment.captured`, `payment.failed`, `refund.created`, `refund.processed`
3. Test mode first: use `rzp_test_*` keys and Razorpay test UPI IDs.

## 6. Vercel frontend integration

The React frontend (repo root) is deployed separately on Vercel. Point it at the API:

```bash
# in the frontend .env (Vercel dashboard)
VITE_API_URL=https://<your-render-domain>/api/v1
```

See `docs/FRONTEND_INTEGRATION.md` for the API client and per-page endpoint mapping. Cookies are cross-site, so the backend needs `COOKIE_SAME_SITE=none` + `COOKIE_SECURE=true` and the Vercel origin in `CORS_ORIGINS`.

## 7. Email (SMTP)

Gmail App Passwords work for development. For production use a transactional provider (Resend, SendGrid, SES) — only `SMTP_*` env vars change.

## 8. AI provider

Set `OPENAI_API_KEY` (preferred, dall-e-3) or `REPLICATE_API_TOKEN` (Flux). Without either, `/ai/generate` returns an honest `503`.

## 9. Post-deploy checklist

- [ ] `GET /health` returns `db: connected`
- [ ] `GET /api-docs` loads Swagger
- [ ] Seed ran; Super Admin can log in
- [ ] Register a customer → verify email → login
- [ ] Create a product as Super Admin → appears in `GET /products`
- [ ] Razorpay test payment verifies end-to-end
- [ ] Webhook test event received in Razorpay dashboard
