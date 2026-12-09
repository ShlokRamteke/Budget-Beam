# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Everyday individuals and personal finance trackers who want a clear, fast way to organize monthly or category budgets and log daily expenses—using ₹ INR by default, with optional currency switching (such as USD, EUR, GBP) for multi-currency personal finance.

## Product Purpose

BudgetBeam lets users set named category budgets, record expenses against each budget, track total spend versus total allocation, and spot remaining room or overspend at a glance. Success means a visitor immediately understands what BudgetBeam does on the landing page, and an authenticated user can create budgets, log expenses, and read their financial position effortlessly.

## Positioning

A direct, envelope-style personal budget and expense tracker where every expense is anchored to a category budget, giving immediate remaining-balance and category-level spend visibility without bloated banking integrations or spreadsheet overhead.

## Operating Context

- Public entry at `/` introducing BudgetBeam and leading into authentication (`/sign-in`, `/sign-up` via Clerk).
- Authenticated workspace at `/dashboard` (overview KPIs, budget vs. spend chart, latest expenses, latest budgets), `/dashboard/budgets` (budget creation and grid), `/dashboard/expenses` (all expenses), and `/dashboard/expenses/[id]` (budget detail, edit/delete budget, add expense, budget-specific expense ledger).
- Persists budgets and expenses in Neon Postgres via Drizzle ORM (`Utils/schema.jsx`, `Utils/dbConfig.jsx`).
- Supports Light, Dark, and System theme switching (`next-themes`).

## Capabilities and Constraints

- Stack: Next.js 14 App Router (JavaScript/JSX), Tailwind CSS, Radix UI / shadcn primitives, Recharts, Lucide icons, Sonner toasts, `emoji-picker-react`, Clerk (`@clerk/nextjs`), Drizzle ORM (`@neondatabase/serverless`).
- Existing database schema (`budgets` and `expenses` tables) must remain compatible; currency preference can be stored client-side (e.g., `localStorage` / React context) with `₹` INR as the default so existing records continue working seamlessly.
- Full redesign scope: both the public landing/auth pages and the entire dashboard experience (`/dashboard`, `/dashboard/budgets`, `/dashboard/expenses`, `/dashboard/expenses/[id]`) must share one cohesive system.
- No fabricated commercial claims (no invented user counts, testimonials, bank-sync claims, or AI-advisor features that do not exist in the codebase).

## Brand Commitments

- Name: **BudgetBeam**.
- Existing assets on hand: `public/logo.svg`, `public/dashboard.png`, `public/dashboard1.png`.
- Light and Dark modes are both first-class supported modes.

## Evidence on Hand

- Working Next.js 14 application with live Clerk authentication and Drizzle/Neon database queries in `app/`.
- Existing brand mark in `public/logo.svg` and legacy dashboard captures in `public/dashboard.png` and `public/dashboard1.png`.
- Absences: no user testimonials, pricing tiers, press quotes, or external bank-sync integrations exist; future copy must not invent them.

## Product Principles

- **Immediate financial legibility:** Total budget, total spend, and remaining balance are readable in seconds without mental arithmetic.
- **Budget-anchored expenses:** Every expense ties back to a budget category so users always know which bucket is absorbing their spend.
- **Honest states:** Empty states (new users with zero budgets), over-budget warnings, loading states, and destructive confirmations are clear and helpful.
- **Frictionless defaults:** Works immediately in ₹ INR while allowing clean currency switching across the workspace.
