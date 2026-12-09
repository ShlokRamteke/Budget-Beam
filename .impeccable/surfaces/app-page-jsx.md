---
version: 1
slug: "app-page-jsx"
primary_target: "app/page.jsx"
related_targets: ["app/layout.jsx","app/(routes)/dashboard/page.jsx","app/(routes)/dashboard/budgets/page.jsx","app/(routes)/dashboard/expenses/page.jsx","app/(auth)/sign-in/[[...sign-in]]/page.jsx","app/(auth)/sign-up/[[...sign-up]]/page.jsx"]
---

# BudgetBeam Surface Brief

- **Scope:** Full website redesign across public landing (`/`), Clerk authentication (`/sign-in`, `/sign-up`), and authenticated workspace (`/dashboard`, `/dashboard/budgets`, `/dashboard/expenses`, `/dashboard/expenses/[id]`).
- **Visitor Mode:** Persuade on `/` and auth entry; Operate on `/dashboard/*`.
- **Constraints:** Preserve Clerk auth, Neon/Drizzle schema, light & dark modes, and truthful copy (no fabricated user counts, testimonials, or bank-sync claims). Default currency `₹` INR with multi-currency switcher (`₹ INR`, `$ USD`, `€ EUR`, `£ GBP`).

## Direction contract

THESIS: Every budget is a registered parcel slip and every expense is a live ink-registered tally—demonstrating BudgetBeam's envelope-anchored math directly in the first viewport rather than hiding behind a generic SaaS hero and static screenshot.

OWN-WORLD: Two-ink risograph postal ledger on uncoated warm bone (`#F7F4EC`) / carbon pressroom (`#121316` dark) with deep press ink (`#141413` / `#F2EFE7`), postal cobalt (`#1D4ED8` / `#60A5FA`), vermilion stamp (`#DF4A20` / `#FF6B42`), and clearance green (`#15803D` / `#34D399`). Typography pairs `Bricolage Grotesque` display headings, `Public Sans` UI copy, and `JetBrains Mono` strictly for tabular currency tallies and serial/date codes. Operate screens dial down thick poster blocks into crisp hairline rules and high-scanability ledger tables.

STORY: A visitor understands within seconds how BudgetBeam ties every daily expense to a named budget envelope, tests live multi-currency allocation and expense logging on the page, believes the product is immediate and honest, and signs in or opens their workspace.

FIRST VIEWPORT: Full-width dispatch header (BudgetBeam mark + currency selector + theme toggle + Sign In / Dashboard CTA) above an asymmetric two-zone first viewport—left column with bold Bricolage display thesis, subcopy, and primary CTA; right column with an interactive synthetic BudgetBeam Parcel Ledger workbench where visitors switch currency (`₹`/`$`/`€`/`£`), log a sample expense, or switch categories to watch remaining runway and status stamps recalculate live.

FORM: Risograph Parcel & Postal Ledger (position 6 of 7 grounded candidates). seed:e367443ad69a1989.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
