# Tetra Digital Services

An ultra-premium **digital subscription marketplace** with a reactive particle
background, a draggable 3D category ring, a live delivery-proof ticker, a
Zustand-powered cart, and **WhatsApp checkout** — no customer account required.

Built with **Next.js (App Router) · TypeScript · Tailwind CSS · shadcn-style UI ·
Framer Motion · Zustand (persisted) · Prisma + Supabase/PostgreSQL · Playwright**.

---

## ✨ Features

- **Moving graphics**
  - `ParticleBackground` — DPR-aware HTML5 canvas particle network that reacts to the pointer.
  - `CategoryCarousel3D` — fully draggable 3D cylinder of category cards (Framer Motion).
  - `DeliveryTicker` / `DeliveryToast` / `ProofWall` — live "recent delivery proofs".
- **WhatsApp Checkout Engine** (`src/lib/whatsapp.ts`)
  - Deterministic, side-effect-free total calculation (integer paise — no float bugs).
  - Generates the exact URL contract: `https://wa.me/919772880079?text=<encoded>`.
  - Payload uses WhatsApp markdown (`*bold*`, clean line breaks).
- **Slide-out cart drawer** backed by a persisted Zustand store.
- **Admin dashboard** at `/admin` — password-gated via middleware, CRUD products &
  categories through **Prisma Server Actions**.
- **E2E tests** (`e2e/`) and a **competitor price monitor** (`scripts/`).

## 🚀 Getting started

```bash
npm install
cp .env.example .env          # fill in values
npm run dev                   # http://localhost:3000
```

The storefront renders immediately using a built-in **seed catalog**, even
before a database is connected.

### Connect the database (Supabase / PostgreSQL)

```bash
# set DATABASE_URL (pooled :6543) and DIRECT_URL (:5432) in .env
npm run db:push     # create tables
npm run db:seed     # load the catalog + delivery proofs
```

### Admin

Set `ADMIN_PASSWORD` in `.env`, then visit `/admin` and sign in. CRUD actions
require a live database connection.

## 🧪 Testing & scraping

```bash
npm run test:e2e    # Playwright checkout flow (boots the dev server)
npm run scrape      # monitor competitor prices -> scripts/competitor_prices.json
```

> The scraper drives a real headless browser. The monitored storefronts use
> Cloudflare bot protection; sites that still block automation are recorded with
> `status: "blocked"` rather than failing the run. It reads only publicly listed
> prices for competitive analysis.

## ⚙️ Configuration

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled (pgBouncer) Postgres URL used at runtime |
| `DIRECT_URL` | Direct Postgres URL used for migrations/seed |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Checkout destination (default `919772880079`) |
| `NEXT_PUBLIC_SITE_NAME` / `NEXT_PUBLIC_SITE_URL` | Branding/SEO |
| `ADMIN_PASSWORD` | Gate for `/admin` |

## 📁 Structure

```
src/
  app/            # App Router pages, /admin, /api/checkout, layout
  components/     # UI (ui/*), graphics, cart, storefront sections
  lib/            # whatsapp engine, prisma, queries, catalog, utils, auth
  store/          # zustand cart (persisted)
  middleware.ts   # /admin auth gate
prisma/           # schema + seed
e2e/              # Playwright checkout tests
scripts/          # competitor price monitor
```

## Money handling

All prices are stored and computed as **integer paise**; only display formatting
divides by 100. This keeps cart totals and the WhatsApp payload exact.
