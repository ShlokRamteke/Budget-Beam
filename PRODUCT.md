# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Everyday individuals and personal finance trackers who want a clear, fast way to organize monthly or category budgets and log daily expenses—using ₹ INR by default, with optional currency switching (such as USD, EUR, GBP) for multi-currency personal finance.

## Product Purpose

BudgetBeam lets users set named category budgets, record expenses against each budget, track total spend versus total allocation, and spot remaining room or overspend at a glance. The fixed goal extends BudgetBeam into a **Vercel-hosted, AI-assisted bulk and quick-log expense ledger**: AI removes manual entry friction (natural-language entries, receipt photos, CSV/PDF bank statements, merchant categorization, and plain-English pacing notes) while deterministic code and user-confirmed slips own every calculation and database write.

## Positioning

An AI-assisted, envelope-anchored personal budget and expense ledger where every expense ties back to a named category budget—combining fast natural-language and bulk statement ingestion with immediate remaining-balance visibility and zero bloated bank-sync overhead.

## Operating Context

- Public entry at `/` introducing BudgetBeam with an interactive sample parcel ledger, leading into Clerk authentication (`/sign-in`, `/sign-up`).
- Authenticated workspace at `/dashboard` (overview KPIs, budget vs. spend chart, quick-log bar, pacing callouts, latest expenses, latest budgets), `/dashboard/budgets` (budget creation and grid), `/dashboard/expenses` (searchable all-expenses ledger & bulk import entry), and `/dashboard/expenses/[id]` (budget detail, edit/delete budget, add expense, budget-specific expense ledger).
- Persists budgets, expenses, and learned merchant rules in Neon Postgres via Drizzle ORM (`Utils/schema.jsx`), with AI and bulk endpoints hosted on Vercel via Clerk-authenticated Next.js App Router API routes (`app/api/*`).
- Supports Light, Dark, and System theme switching (`next-themes`).

## Capabilities and Constraints

- **Stack:** Next.js 14 App Router (JavaScript/JSX), Tailwind CSS, Radix UI / shadcn primitives, Recharts, Lucide icons, Sonner toasts, `emoji-picker-react`, Clerk (`@clerk/nextjs`), Drizzle ORM (`@neondatabase/serverless`), Zod validation, `papaparse` (CSV), `pdf-parse` (digital PDFs), and `@google/genai` (`gemini-3.5-flash-lite`) deployed on Vercel.
- **Shipped capabilities:**
  - Envelope CRUD (`budgets`), single expense logging/deletion (`expenses`), side-by-side budget vs. spend chart, multi-currency display switcher (`₹ INR` default, `USD`, `EUR`, `GBP`), Light/Dark themes, and Risograph Parcel & Postal Ledger UI.
  - **Server boundary (`app/api/*`):** Clerk-authenticated Next.js App Router API routes (`requireAuthenticatedEmail()`), `serverDb` wrapper, additive `Expenses.fingerprint` and `MerchantRules` schema in Neon, `lib/aiClient.js` (`@google/genai` targeting `gemini-3.5-flash-lite` with Zod 4 `z.toJSONSchema()`), and SHA-256 `lib/fingerprint.js`.
  - **AI Quick-Log (`/dashboard`):** `POST /api/ai/quick-log`, `POST /api/expenses`, and `QuickLogBar` supporting natural-language notes and receipt/UPI screenshot uploads (<= 4 MB) into an editable Confirmation Parcel Slip with confidence stamps and `MerchantRules` opt-in.
  - **Bulk Import Staging Ledger (`/dashboard/expenses/import`):** Deterministic CSV (`papaparse`), digital PDF (`pdf-parse` v2), and pasted-line extractors (`lib/importParsers.js`), `POST /api/ai/bulk-parse` (fingerprint dedupe + saved rule matching + unique-merchant batched LLM categorization in chunks of 35 + up to 5 receipt images), `POST /api/expenses/batch` (single Drizzle batch insert + rule upsert), and `BulkImportWorkbench` responsive staging table.
  - **Pacing & Smart Search:** Deterministic burn-rate engine (`lib/pacing.js`), `POST /api/ai/pacing-summary` with graceful deterministic fallback, `PacingStrip` on `/dashboard`, `POST /api/ai/query-filter` (validated Zod filter predicates, never raw SQL), and Smart Filter chips in `ExpenseListTable`.
- **Known limits / follow-ups:**
  - Scanned (image-only) PDFs return HTTP `422` with guidance to upload screenshots via the Receipt Images tab (native Gemini PDF fallback is not yet implemented).
  - Pacing math compares current calendar month progress against all-time envelope `totalSpend` to match existing `CardInfo`/`BudgetItem` totals.
- **Strict constraints:**
  - Existing `budgets` and `expenses` tables must remain backward-compatible; schema extensions (`fingerprint`, `merchant_rules`) are additive.
  - All financial arithmetic (`totalBudget`, `totalSpend`, `remaining`, utilization `%`, pacing math) must remain 100% deterministic in code—never delegated to an LLM.
  - Every AI-parsed expense or bulk import batch requires explicit user confirmation before writing to Neon.
  - No fabricated commercial claims on public surfaces; unshipped AI features must not be claimed as live until implemented.

## Brand Commitments

- Name: **BudgetBeam**.
- Visual system: Risograph Parcel & Postal Ledger (`DESIGN.md`, `.impeccable/design.json`).
- Existing assets on hand: `public/logo.svg`, `public/dashboard.png`, `public/dashboard1.png`.
- Light (Uncoated Bone) and Dark (Carbon Press) modes are both first-class supported modes.

## Evidence on Hand

- Working Next.js 14 application with live Clerk authentication, Drizzle/Neon database queries, redesigned UI in `app/` and `components/`, and six Clerk-gated `app/api/*` routes (`quick-log`, `bulk-parse`, `pacing-summary`, `query-filter`, `expenses`, `expenses/batch`).
- Schema pushed to Neon (`expenses.fingerprint` nullable column and `merchant_rules` table) with existing `budgets`/`expenses` rows intact.
- Automated checks passed: `npm run build`, `impeccable detect` (0 findings after fixing off-ramp badge font sizes), helper/parser/pacing self-checks, live `gemini-3.5-flash-lite` structured JSON call, and unauthenticated `401` smoke tests on all 6 API routes.
- Design specifications in `DESIGN.md` and `.impeccable/design.json`.
- Remaining manual verification: authenticated browser walkthrough across Light/Dark modes at `1440px`/`390px`, real bank CSV/digital PDF/receipt uploads, and Vercel deployment with `GEMINI_API_KEY` and `DATABASE_URL` configured.

## Product Principles

- **Immediate financial legibility:** Total budget, total spend, and remaining balance are readable in seconds without mental arithmetic—all math computed deterministically.
- **Budget-anchored expenses:** Every expense ties back to a budget category so users always know which bucket is absorbing their spend.
- **AI removes entry friction, never agency:** AI parses, matches, and summarizes; the user reviews and confirms every ledger write.
- **Honest states:** Empty states, over-budget warnings, duplicate flags, low-confidence categorizations, and API/loading states are clear and actionable.
- **Vercel-native & frictionless defaults:** Runs cleanly on Vercel serverless without GPU servers; works immediately in ₹ INR while allowing clean currency switching across the workspace.
