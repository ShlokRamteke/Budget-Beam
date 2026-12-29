---
name: "BudgetBeam"
description: "Envelope-style personal budget and expense ledger built as a two-ink risograph postal slip system on uncoated warm bone and carbon pressroom surfaces."
colors:
  postal-cobalt: "#1D4FD7"
  postal-cobalt-tint: "#E6EBFA"
  postal-cobalt-deep: "#153A9D"
  vermilion-stamp: "#E0491F"
  destructive-ink: "#D1381A"
  clearance-green: "#157E3C"
  uncoated-bone: "#F7F5ED"
  stock-surface: "#FCFBF8"
  press-ink: "#151514"
  bone-secondary: "#ECE8DF"
  bone-muted: "#E9E5DD"
  slate-graphite: "#605E57"
  hairline-rule: "#CFCABF"
  input-rule: "#CAC5B9"
  primary-ink-paper: "#FAF9F4"
  carbon-press: "#121316"
  carbon-surface: "#191B1F"
  warm-newsprint: "#F2EFE8"
  luminous-cobalt: "#5593F7"
  luminous-vermilion: "#FA6E47"
  luminous-clearance: "#36D399"
  carbon-muted: "#25272C"
  newsprint-muted: "#B1ACA0"
  carbon-rule: "#33363D"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Public Sans, system-ui, sans-serif"
    fontSize: "3.4rem"
    fontWeight: 800
    lineHeight: 1.03
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, Public Sans, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Bricolage Grotesque, Public Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: "0em"
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0.04em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  sm: "2px"
  md: "4px"
  lg: "6px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  "2xl": "24px"
  section: "64px"
components:
  button-primary:
    backgroundColor: "{colors.postal-cobalt}"
    textColor: "{colors.primary-ink-paper}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "40px"
  button-primary-lg:
    backgroundColor: "{colors.postal-cobalt}"
    textColor: "{colors.primary-ink-paper}"
    rounded: "{rounded.lg}"
    padding: "0 24px"
    height: "48px"
  button-stamp:
    backgroundColor: "{colors.vermilion-stamp}"
    textColor: "{colors.primary-ink-paper}"
    rounded: "{rounded.lg}"
    padding: "0 24px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.stock-surface}"
    textColor: "{colors.press-ink}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.press-ink}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
    height: "40px"
  input-field:
    backgroundColor: "{colors.uncoated-bone}"
    textColor: "{colors.press-ink}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
    height: "40px"
  card-surface:
    backgroundColor: "{colors.stock-surface}"
    textColor: "{colors.press-ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  status-stamp-clear:
    textColor: "{colors.clearance-green}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  status-stamp-over:
    textColor: "{colors.vermilion-stamp}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
---

# Design System: BudgetBeam

## Overview

**Creative North Star: "The Risograph Parcel & Postal Ledger"**

BudgetBeam treats personal finance as a registered envelope-and-tally ledger printed in two bold inks on uncoated paper stock. On public persuasion and authentication surfaces (`/`, `/sign-in`, `/sign-up`), strong 2px press-ink structural frames, Postal Cobalt dispatch bands, and an interactive live Parcel Ledger workbench demonstrate envelope math directly in the first viewport.

Inside the authenticated workspace (`/dashboard`, `/dashboard/budgets`, `/dashboard/expenses`, `/dashboard/expenses/[id]`), the system dials down poster weight into crisp 1px hairline rules, divided KPI strips, side-by-side allocation-vs-spend bars, and high-scanability ledger tables. Light mode (`Uncoated Bone`) and Dark mode (`Carbon Press`) are first-class equivalents, preserving contrast and semantic ink separation across every surface.

**Key Characteristics:**
- Tactile two-ink risograph contrast pairing Postal Cobalt with Vermilion Stamp and Clearance Green status inks.
- Persuade-to-Operate weight shift: 2px ink frames on landing and auth shells, 1px hairline borders inside daily workspace screens.
- Strict tabular numerical discipline in `JetBrains Mono` for all currency amounts, utilization percentages, and envelope codes.
- Responsive container-query ledger tables that transform cleanly into stacked cards below 560px container width.

## Colors

A disciplined two-ink ledger palette anchored on warm uncoated paper stock in daylight and deep carbon pressroom tones at night, reserving saturated accents strictly for primary actions, chart series, and runway status stamps.

### Primary
- **Postal Cobalt** (`#1D4FD7`): Primary brand ink for primary buttons, active envelope indicators, allocation progress bars, chart "Allocated" series, and committed dispatch bands. Shifts to **Luminous Cobalt** (`#5593F7`) in Dark mode.
- **Postal Cobalt Tint** (`#E6EBFA`): Soft tinted wash for active sidebar links, icon badges, and subtle interactive hover highlights, paired with **Postal Cobalt Deep** (`#153A9D`) for foreground contrast.

### Secondary
- **Vermilion Stamp** (`#E0491F`): High-visibility stamp ink reserved for overspent balances, `OVER` / `Over Limit` warnings, chart "Spent" bars, destructive hover states, input carets, and the high-contrast landing CTA inside Cobalt dispatch strips. Shifts to **Luminous Vermilion** (`#FA6E47`) in Dark mode.
- **Clearance Green** (`#157E3C`): Verification ink reserved strictly for positive remaining runway, `Clear` / `On Track` stamps, and capability checkmarks. Shifts to **Luminous Clearance** (`#36D399`) in Dark mode.
- **Destructive Ink** (`#D1381A`): Dedicated destructive action fill for confirmation buttons.

### Neutral
- **Uncoated Bone** (`#F7F5ED`): Primary light-mode canvas and input surface background, giving the page warm paper stock character instead of stark white.
- **Stock Surface** (`#FCFBF8`): Elevated card, sidebar, table, and popover surface in Light mode, paired with **Primary Ink Paper** (`#FAF9F4`) for text on dark Cobalt fills.
- **Press Ink** (`#151514`): Primary typography ink and 2px focal frame stroke in Light mode.
- **Bone Secondary** (`#ECE8DF`) & **Bone Muted** (`#E9E5DD`): Subtle table header fills, meter tracks, and hover washes.
- **Slate Graphite** (`#605E57`): Secondary captions, table column headers, and helper copy.
- **Hairline Rule** (`#CFCABF`) & **Input Rule** (`#CAC5B9`): 1px structural dividers, KPI strip separators, and default input strokes.
- **Carbon Press** (`#121316`) & **Carbon Surface** (`#191B1F`): Dark-mode background canvas and elevated card/sidebar surface, paired with **Warm Newsprint** (`#F2EFE8`) text, **Carbon Muted** (`#25272C`) tracks, **Newsprint Muted** (`#B1ACA0`) secondary text, and **Carbon Rule** (`#33363D`) dividers.

### Named Rules
**The Two-Ink + Stamp Hierarchy Rule.** Postal Cobalt (`#1D4FD7` / `#5593F7`) leads interactive actions and allocated capacity; Vermilion Stamp (`#E0491F` / `#FA6E47`) and Clearance Green (`#157E3C` / `#36D399`) never compete for primary navigation and appear only to signal spend, overspend, or positive clearance.

**The Dual-Theme Fidelity Rule.** Every semantic token must bind to the `:root` / `.dark` CSS variables (`background`, `surface`, `foreground`, `primary`, `stamp`, `clearance`, `border`) so `Uncoated Bone` daylight and `Carbon Press` night modes remain equally legible without hardcoded light-only backgrounds.

## Typography

**Display Font:** `Bricolage Grotesque` (with `Public Sans, system-ui, sans-serif` fallback)
**Body Font:** `Public Sans` (with `system-ui, sans-serif` fallback)
**Label/Mono Font:** `JetBrains Mono` (with `ui-monospace, monospace` fallback)

**Character:** Expressive, slightly condensed geometric display warmth in `Bricolage Grotesque` establishes authority on headings and envelope titles, grounded by crisp utilitarian `Public Sans` prose and aligned `JetBrains Mono` numerical tallies.

### Hierarchy
- **Display** (800, 3.4rem / 2.25rem mobile, line-height 1.03, tracking -0.03em): Hero thesis headline (`text-4xl sm:text-5xl lg:text-[3.4rem]`) with balanced text wrapping.
- **Headline** (700–800, 2.25rem / 1.875rem mobile, line-height 1.15, tracking -0.025em): Section headlines, auth shell titles, and dashboard page headings (`text-2xl sm:text-3xl`).
- **Title** (700, 1.125rem–1.25rem, line-height 1.25): Card headers, budget envelope names, chart titles, and dialog titles.
- **Body** (400–500, 1rem / 0.875rem, line-height 1.625): Lead descriptions (constrained to `44ch–58ch`), form copy, and ledger item labels.
- **Label** (600, 0.75rem, uppercase, tracking 0.04em): KPI strip labels, table column headers, and form field labels.
- **Mono** (600–700, 0.75rem–1.5rem, tabular-nums): Strictly all currency amounts (`₹`, `$`, `€`, `£`), percentages, dates, and envelope serial codes (`ENV-01`, `BB-01`).

### Named Rules
**The Tabular Tally Rule.** Every currency figure, percentage, and date code must use `JetBrains Mono` with `font-variant-numeric: tabular-nums` so columns of figures stay vertically aligned as values recalculate live.

**The Balanced Display Rule.** Headings (`h1`–`h4`) inherit `text-wrap: balance`, while paragraphs and list items inherit `text-wrap: pretty`, preventing ragged single-word orphans across responsive breakpoints.

## Layout

Landing and workspace content centers inside a `1280px` (`max-w-7xl`) container with responsive horizontal padding (`16px` mobile, `24px` sm, `32px` lg). On Persuade surfaces (`/`), the first viewport splits on a 12-column grid into a `5`-column thesis column and `7`-column interactive Parcel Ledger workbench, followed by `64px–80px` vertical section rhythm (`py-16 lg:py-20`). Auth pages (`/sign-in`, `/sign-up`) use a full-height `5/7` split between a Postal Cobalt dispatch column and a centered Clerk card column.

In Operate mode (`/dashboard/*`), a fixed `256px` (`w-64`) sidebar anchors desktop navigation (`md:pl-64` content offset), collapsing into a sticky mobile header with a `288px` (`w-72`, `max-w-[82vw]`) slide-over drawer below `768px`. Dashboard Overview pairs a 4-column divided KPI strip (`1 -> 2 -> 4` columns) with an `8/4` main-to-sidebar grid (`BarChartDashboard` + `ExpenseListTable` beside `Latest Budgets`). The Budgets grid scales across `1 -> 2 -> 3` columns (`20px` gap). Inside `.ledger-table-wrapper`, CSS container queries (`@container (width < 560px)`) collapse multi-column tables into stacked label-value cards so no horizontal scroll trap occurs on narrow viewports.

## Elevation & Depth

BudgetBeam is flat by default and conveys hierarchy through crisp borders and subtle tonal paper layering between `Uncoated Bone` (`#F7F5ED`) and `Stock Surface` (`#FCFBF8`)—or `Carbon Press` (`#121316`) and `Carbon Surface` (`#191B1F`) in Dark mode. Drop shadows are withheld from routine dashboard KPIs, budget cards, and tables, appearing only on the hero Parcel Ledger workbench, floating dropdowns/tooltips, and modal/drawer overlays.

### Shadow Vocabulary
- **Ledger Workbench** (`box-shadow: 0 1px 2px rgba(20, 20, 19, 0.06), 0 8px 24px -12px rgba(20, 20, 19, 0.12)`): Applied to the hero `ParcelLedgerPreview` card in Light mode to lift the interactive workbench off the paper stock.
- **Ledger Workbench Dark** (`box-shadow: 0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 28px -12px rgba(0, 0, 0, 0.5)`): Paired dark-mode elevation for the interactive workbench on Carbon Press.

### Named Rules
**The Hairline-First Rule.** Inside `/dashboard/*`, depth comes from surface contrast and `1px` `Hairline Rule` (`#CFCABF` / `#33363D`) borders or internal `divide-x` / `divide-y` rules—never stacked drop shadows on cards or table rows.

**The Persuade vs. Operate Weight Rule.** Bold `2px` `Press Ink` (`#151514`) borders frame focal Persuade containers (hero workbench, sample matrix, dispatch strip, Clerk auth card), while daily Operate containers drop to `1px` borders to minimize visual fatigue.

## Shapes

Every container adheres to tight postal-slip geometry anchored by `--radius: 0.375rem` (`6px`). Outer cards, buttons, inputs, dialogs, and ledger tables use `6px` corners (`rounded-md`), while nested sub-elements—icon wells, status stamps, progress bar tracks, envelope badges, and table delete buttons—step down cleanly to `2px` (`rounded-sm`). Dashed `1px` or `2px` borders (`border-dashed`) serve two functional roles: indicating an open action slot (`CreateBudget` tile and empty-state prompt) and separating a parcel header from its perforated slip ledger (`ParcelLedgerPreview`).

## Components

### Buttons
Tactile, sharp-cornered action controls with clear focus rings (`2px` `ring` offset by `2px`) and crisp hover state shifts.
- **Shape:** Tight rounded corners (`6px` radius).
- **Primary:** Solid `Postal Cobalt` (`#1D4FD7`) fill with `Primary Ink Paper` (`#FAF9F4`) text, `40px` height (`8px 16px` padding), or `48px` height (`0 24px` padding) for hero/landing CTAs.
- **Hover / Focus:** `90%` primary opacity on hover; `2px` Cobalt focus-visible ring with `2px` background offset.
- **Secondary / Outline / Ghost:** Outline uses `Stock Surface` (`#FCFBF8`) with `1px` border (`Input Rule` or `25%` foreground tint) and `Bone Secondary` (`#ECE8DF`) hover; Ghost uses transparent fill with `Postal Cobalt Tint` (`#E6EBFA`) hover; Stamp CTA uses `Vermilion Stamp` (`#E0491F`) with `2px` `Press Ink` border inside Cobalt dispatch bands.

### Cards / Containers
Structured paper slips divided cleanly by internal hairlines rather than nested card stacks.
- **Corner Style:** `6px` outer radius (`rounded-md`), `2px` inner badge/track radius (`rounded-sm`).
- **Background:** `Stock Surface` (`#FCFBF8`) in Light mode; `Carbon Surface` (`#191B1F`) in Dark mode.
- **Shadow Strategy:** Flat `1px` border in Operate mode; `Ledger Workbench` shadow only on the landing interactive preview.
- **Border:** `1px` `Hairline Rule` (`#CFCABF` / `#33363D`) on dashboard cards, shifting to `Postal Cobalt` at `60%` opacity on clickable `BudgetItem` hover; `2px` dashed border on `CreateBudget`.
- **Internal Padding:** `20px` (`p-5`) across KPI cells, `BudgetItem` cards, and chart containers; `24px` (`p-6`) on modal dialogs and empty-state tiles.

### Inputs / Fields
Clean, high-contrast ledger entry fields with a signature Vermilion Stamp text caret.
- **Style:** `40px` height (`36px` compact inline quick-log/filter), `6px` radius, `1px` `Input Rule` (`#CAC5B9`) border, `Uncoated Bone` (`#F7F5ED`) background, `8px 12px` padding, and `caret-color` bound to `Vermilion Stamp`.
- **Focus:** `2px` `Postal Cobalt` focus-visible ring offset by `2px`.
- **Disabled / Numeric:** `50%` opacity on disabled; numeric amount inputs enforce `JetBrains Mono` with `tabular-nums`.

### Navigation
Dual-mode navigation adapted cleanly between landing persuasion and persistent workspace operation.
- **Landing Header:** Sticky `top-0` dispatch bar on `Uncoated Bone` (`#F7F5ED`) with a `2px` bottom rule (`15%` foreground), `BudgetBeamLogo`, section anchor links (`Live ledger`, `Envelope structure`), compact `CurrencySwitcher`, `ThemeToggle`, and `Sign in` / `Get Started` (or `Dashboard` + Clerk `UserButton`).
- **Workspace Sidebar:** Fixed `256px` left rail on `Stock Surface` (`#FCFBF8`) with `1px` right border, `BudgetBeamLogo`, three primary routes (`Overview`, `Budgets`, `Expenses`) using `Postal Cobalt Tint` active state (`border-primary/30`, `text-primary`, `font-semibold`), a `Landing overview` return link, and Clerk user identity footer. Collapses into a slide-over drawer on mobile viewports.

### Parcel Ledger Workbench & Slip Tables
Signature interactive and operational pattern pairing category status stamps, utilization bars, and responsive ledger tables.
- **Header & Envelope Tabs:** `ParcelLedgerPreview` opens with a `Postal Cobalt` dispatch header containing a `Sample Ledger` pill and reset trigger, followed by a 4-tab envelope selector (`ENV-01`–`ENV-04`) showing inline `OVER` stamp badges whenever spend exceeds allocation.
- **Status Stamps & Utilization Track:** `On Track` / `Clear` stamps pair `15%` `Clearance Green` tint with `40%` border; `Over Limit` / `Over` stamps pair `15%` `Vermilion Stamp` tint with `40%` border. Progress bars sit inside a `10px–12px` bordered `Bone Secondary` track (`2px` radius) that fills in `Postal Cobalt`, shifting to `Vermilion Stamp` at `≥85%` utilization or overspend.
- **Responsive Ledger Table:** Sticky `Bone Secondary` uppercase headers (`12px`, `0.04em` tracking) above tabular-numeral rows (`14px`–`16px` vertical padding), transforming at `<560px` container width into `12px`-padded bordered row cards with `data-label` uppercase prefixes.

### AI Quick-Log, Pacing Dispatch & Bulk Staging Ledger
Operate-mode extensions that reuse existing hairline surfaces, `6px`/`2px` geometry, and semantic status tokens:
- **Quick-Log & Confirmation Slip (`QuickLogBar`):** Compact single-row input bar on `Stock Surface` (`#FCFBF8` / `#191B1F`) with receipt image picker and `Parse` CTA. Parsed drafts reveal a `1px` `border-dashed` Confirmation Slip on `Uncoated Bone` / `Carbon Press` with `HIGH` (`clearance`), `MEDIUM` (`primary`), or `LOW` (`stamp`) confidence badges (`12px` uppercase mono), editable Item/Amount/Date/Envelope fields, and a `Remember merchant` checkbox.
- **Pacing Dispatch Strip (`PacingStrip`):** Compact hairline-bordered strip above the dashboard chart/table split displaying 1–2 concise pacing callouts styled with `clearance`/`primary`/`stamp` border+tint tokens beside `Day X/Y · Z% month elapsed` in `JetBrains Mono` (`tabular-nums`). No eyebrow kicker.
- **Bulk Import Staging Workbench (`BulkImportWorkbench`):** Three-tab source selector (`CSV / PDF File`, `Receipt Images`, `Paste Lines`), dashed upload dropzone, mono summary bar, bulk envelope toolbar, and responsive `.ledger-table-wrapper` staging table with `DUPLICATE` (`stamp`), `RULE MATCH` (`clearance`), `AI MATCH` (`primary`), and `NEEDS ENVELOPE` (`muted`) status stamps.
- **Smart Filter Chips (`ExpenseListTable`):** Preserves keyword search as default; adds a `Smart filter` button alongside active filter chips (`border-primary/30 bg-accent text-primary text-xs font-mono`) and a one-click `Clear smart filter` action.

## Do's and Don'ts

### Do:
- **Do** format every currency value, utilization percentage, date stamp, and envelope serial code in `JetBrains Mono` with `tabular-nums`.
- **Do** keep `₹` INR as the default display currency while routing all formatted totals through `useCurrency()` so `₹`, `$`, `€`, and `£` switch cleanly.
- **Do** preserve `2px` `Press Ink` (`#151514`) borders on landing/auth focal frames and `1px` `Hairline Rule` borders inside `/dashboard/*` workspace views.
- **Do** wrap all data tables in `.ledger-table-wrapper` with `data-label` cell attributes so narrow containers stack rows cleanly without horizontal overflow.
- **Do** reserve `Vermilion Stamp` (`#E0491F` / `#FA6E47`) for overspend warnings, `Spent` series, input carets, and high-contrast Cobalt-strip CTAs.

### Don't:
- **Don't** add decorative eyebrows, kickers, or uppercase category tags above section headings (`h1`/`h2`).
- **Don't** apply drop shadows to dashboard KPI strips, `BudgetItem` cards, or `ExpenseListTable` containers—keep Operate surfaces flat.
- **Don't** invent placeholder social proof, user counts, testimonials, or bank-sync claims anywhere in UI copy.
- **Don't** hardcode light-only hex backgrounds on surfaces or charts; bind to CSS theme variables or explicit `resolvedTheme` light/dark pairs.
- **Don't** increase card or button corner radii into pill-heavy shapes; keep `--radius` anchored at `6px` (`2px` for inner tracks and stamps).
