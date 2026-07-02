# Prime Hardware

Hardware essentials e-commerce storefront (faucets, bidets, chargers, cords, doorknobs, tools, small appliances, bulk packs). Replicated from the Prime Academics school-supplies demo, with a real data layer.

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript + Tailwind v4
- **Hardcoded catalog** — products + variants (SKU, price, stock, weight) in `src/lib/db.ts`
- **Epaygames** — PH payment gateway (GCash, Maya, Bayad)
- **Resend** — order confirmation email
- **Vercel** — hosting

> **Prototype status:** the catalog is hardcoded and orders live in an in-memory store (no database). Data resets on server restart and is per-instance — fine for a prototype, not for live. To go live, swap the in-memory store in `src/lib/db.ts` for a real database.

## Architecture

```
browse (Server Components, ISR) → add to cart (localStorage) → /checkout
  → POST /api/checkout  (resolves variants server-side, enforces stock + MOQ,
                          computes shipping + gateway fee, saves order with
                          idempotency_key, generates Epaygames transaction)
  → redirect to Epaygames → on payment, gateway calls POST /api/payment/webhook
  → verifies HMAC signature → marks order completed (idempotent — replays don't
     re-email or double-decrement stock) → decrements stock → sends Resend email
  → /order-success
```

## Admin

A minimal fulfillment admin at `/admin` (password gate via `ADMIN_PASSWORD`): orders list with status filter, order detail with status transitions, and a per-variant stock editor.

## Setup

### 1. Environment

Copy `.env.example` to `.env.local` and fill in:

- `EPAYGAMES_*` (staging until you go live; set `EPAYGAMES_ENV=production` + the production IPs when ready)
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (optional — without it, emails are skipped)
- `NEXT_PUBLIC_SITE_URL` (your deploy URL — used to build the gateway redirect + webhook URLs)
- `ADMIN_PASSWORD` (to enable the `/admin` fulfillment UI)

No database env is needed — the catalog is hardcoded in `src/lib/db.ts` and orders are held in memory. Without Epaygames creds, checkout captures a `pending` order and shows a setup-required notice (manual mode).

### 2. Run

```bash
pnpm dev
```

## Payment webhook

After a payment, Epaygames POSTs to `/api/payment/webhook`. Configure that URL in your Epaygames merchant dashboard (or set `EPAYGAMES_WEBHOOK_URL`). The webhook verifies the HMAC and is idempotent — replays don't re-send the email or double-decrement stock.

## Catalog

Products, variants, and shipping rates are defined in `src/lib/db.ts`. Add or edit items there directly (each variant carries its own SKU, price, compare-at, weight, and stock).

## Images

Product photos use Unsplash URLs for convenience. For production, self-host them (Vercel Blob / your own CDN) and update `image_path`.

