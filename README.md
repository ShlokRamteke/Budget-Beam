# BudgetBeam

Envelope-anchored personal budget and expense ledger built with Next.js 14, Clerk, Drizzle ORM + Neon Postgres, and Google Gemini (`gemini-3.5-flash-lite`). Defaults to **₹ INR** with instant switching across **INR, USD, EUR, and GBP**, plus first-class **Light (Uncoated Bone)** and **Dark (Carbon Press)** themes.

## Features

- **Budget Envelopes:** Create, edit, and delete named category budgets with emoji icons, spending caps, utilization meters, and live side-by-side Budget vs. Spend charts.
- **Expense Ledger:** Single expense logging and deletion, responsive container-query tables (`<560px` card stacking), and inline envelope creation from Quick-Log, Bulk Import, and the dashboard empty state.
- **AI Quick-Log (`/dashboard`):** Parse natural-language notes (e.g., `"Paid 420 for Swiggy lunch yesterday"`) or PNG/JPEG/WebP receipt and UPI screenshots (`<= 4 MB`) into an editable Confirmation Slip with confidence badges (`HIGH` / `MEDIUM` / `LOW`) and optional `merchant_rules` memory. Nothing writes to Postgres until confirmed.
- **Bulk Import Staging Ledger (`/dashboard/expenses/import`):**
  - Bank/UPI **CSV** (`papaparse`, parsed locally, skips pure credit/inflow rows)
  - Digital selectable-text **PDF** statements (`pdf-parse` v2, `<= 4 MB`)
  - **Pasted** SMS alerts, WhatsApp notes, or ledger lines
  - Up to **5 receipt images** per batch (`<= 4 MB` each)
  - Deterministic SHA-256 `fingerprint` duplicate flagging + `merchant_rules` matching (0 LLM tokens) + batched unique-merchant AI categorization (chunks of 35, capped at 5 chunks / 175 unique merchants per request).
- **Deterministic Pacing & Smart Search:**
  - `lib/pacing.js` calculates month progress, projected month-end spend, and `on_track` / `watch` / `over_limit` status entirely in code; `PacingStrip` adds 1–2 plain-English notes (falling back to deterministic templates if AI is unavailable or rate-limited).
  - Natural-language **Smart filter** in the expenses ledger translates queries into validated Zod filter predicates (never raw SQL) with removable chips and instant keyword search as the default.

## Tech Stack

- **Framework:** Next.js 14 (App Router, JSX) + Tailwind CSS + Radix UI / shadcn primitives
- **Auth:** Clerk (`@clerk/nextjs` v5)
- **Database:** Neon Postgres (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm`)
- **AI & Parsing:** `@google/genai` (`gemini-3.5-flash-lite`), `zod` v4 (`z.toJSONSchema()`), `papaparse`, `pdf-parse` v2
- **Charts / UI:** Recharts, Lucide icons, Sonner toasts, `emoji-picker-react` (lazy-loaded), `next-themes`

## Architecture & Security

- All database access runs strictly inside **Clerk-authenticated `app/api/*` routes** (`Utils/serverDb.js`, lazy-initialized so builds succeed without `DATABASE_URL`). No DB credentials are exposed to client bundles.
- Every route verifies ownership (`createdBy === email`) and validates payloads with Zod.
- All financial math (totals, remaining runway, utilization `%`, pacing, duplicate fingerprints) runs deterministically in code — never delegated to the LLM.
- Per-user sliding-window rate limiting (`lib/rateLimit.js`) protects all `/api/ai/*` endpoints.

### API Routes

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/budgets` | `GET`, `POST` | List budgets with totals; create envelope |
| `/api/budgets/[id]` | `GET`, `PATCH`, `DELETE` | Fetch envelope + expenses; update; delete envelope + its expenses |
| `/api/expenses` | `GET`, `POST` | List all user expenses; create expense (+ optional `merchant_rules` upsert) |
| `/api/expenses/[id]` | `DELETE` | Delete owned expense |
| `/api/expenses/batch` | `POST` | Batch-insert approved staging rows + upsert marked rules |
| `/api/ai/quick-log` | `POST` | Parse text note or receipt image into editable slip (`20/min`) |
| `/api/ai/bulk-parse` | `POST` | Dedupe, rule-match, and batch-categorize CSV/PDF/lines/images (`6/min`) |
| `/api/ai/pacing-summary` | `POST` | Plain-English notes from pre-computed pacing stats (`15/min`, graceful fallback) |
| `/api/ai/query-filter` | `POST` | Translate natural-language search into validated filter fields (`20/min`) |

## Database Schema (`Utils/schema.jsx`)

- `budgets` — `id`, `name`, `amount`, `icon`, `createdBy`
- `expenses` — `id`, `name`, `amount`, `budgetId` (FK → `budgets.id`), `createdAt` (`DD/MM/YYYY`), `fingerprint` (nullable SHA-256)
- `merchant_rules` — `id`, `pattern`, `budgetId` (FK → `budgets.id`, `onDelete: "cascade"`), `createdBy`, `createdAt`

## Local Setup

Requires **Node.js 20.12+** (used for built-in `process.loadEnvFile` in `drizzle.config.js`).

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   DATABASE_URL=postgresql://user:password@host/db?sslmode=require

   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
   NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
   NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
   ```
   > Never prefix `GEMINI_API_KEY` or `DATABASE_URL` with `NEXT_PUBLIC_`.
3. **Push the Drizzle schema to Neon:**
   ```bash
   npx drizzle-kit push --config drizzle.config.js
   ```
4. **Run the dev server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Serve production build |
| `npm run db:push` | Run `drizzle-kit push` (pass `-- --config drizzle.config.js` if needed) |
| `npm run db:studio` | Open Drizzle Studio |

## Deploy on Vercel

1. Import the repository into Vercel.
2. Add **`DATABASE_URL`**, **`GEMINI_API_KEY`**, and all **Clerk** environment variables under **Project Settings → Environment Variables** (Preview & Production). Remove any legacy `NEXT_PUBLIC_DATABASE_URL` variable.
3. Deploy — `next.config.mjs` marks `pdf-parse` as a server external package (`serverComponentsExternalPackages`), and `Utils/serverDb.js` initializes lazily so builds succeed even without runtime secrets attached.

## Known Limits

- **Scanned (image-only) PDFs:** `pdf-parse` requires selectable text; scanned PDFs return HTTP `422` prompting upload via the **Receipt Images** tab.
- **Rate limiter scope:** `lib/rateLimit.js` is in-memory per serverless instance. Upgrade to Upstash Redis / Vercel KV for strict global limits across concurrent instances.
- **Pacing window:** Compares calendar month elapsed progress against all-time envelope `totalSpend` to match KPI card totals.
- **Gemini Free Tier privacy:** Google may use Free Tier API inputs/outputs to improve products; use a Paid API key for real bank statements or sensitive receipts.

## Project Docs

- [PRODUCT.md](./PRODUCT.md) — product purpose, capabilities, and constraints
- [DESIGN.md](./DESIGN.md) — Risograph Parcel & Postal Ledger design system map (full spec in `.impeccable/design-full.md`)
