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

<!-- impeccable:design-map -->
Name: BudgetBeam
Colors: primary: postal-cobalt #1D4FD7; secondary: vermilion-stamp #E0491F; neutral: uncoated-bone #F7F5ED; primary: postal-cobalt-tint #E6EBFA; primary: postal-cobalt-deep #153A9D (+19 more in the sidecar)
Fonts: Bricolage Grotesque (display, headline, title); Public Sans (body, label); JetBrains Mono (mono)
Spacing: xs 4px, sm 8px, md 12px, lg 16px, xl 20px, 2xl 24px, section 64px
Radius: sm 2px, md 4px, lg 6px
North Star: "The Risograph Parcel & Postal Ledger"
Rules:
- The Two-Ink + Stamp Hierarchy Rule. Postal Cobalt (`#1D4FD7` / `#5593F7`) leads interactive actions and allocated capacity; Vermilion Stamp (`#E0491F` / `#FA6E47`) and Clearance Green (`#157E3C` / `#36D399`) never compete for primary navigation and appear only to signal spen...
- The Dual-Theme Fidelity Rule. Every semantic token must bind to the `:root` / `.dark` CSS variables (`background`, `surface`, `foreground`, `primary`, `stamp`, `clearance`, `border`) so `Uncoated Bone` daylight and `Carbon Press` night modes remain equally legible without ha...
- The Tabular Tally Rule. Every currency figure, percentage, and date code must use `JetBrains Mono` with `font-variant-numeric: tabular-nums` so columns of figures stay vertically aligned as values recalculate live.
- (+3 more)
Elevation:
- Ledger Workbench: 0 1px 2px rgba(20, 20, 19, 0.06), 0 8px 24px -12px rgba(20, 20, 19, 0.12)
- Ledger Workbench Dark: 0 1px 2px rgba(0, 0, 0, 0.35), 0 12px 28px -12px rgba(0, 0, 0, 0.5)
Don't:
- Don't add decorative eyebrows, kickers, or uppercase category tags above section headings (`h1`/`h2`).
- Don't apply drop shadows to dashboard KPI strips, `BudgetItem` cards, or `ExpenseListTable` containers—keep Operate surfaces flat.
- Don't invent placeholder social proof, user counts, testimonials, or bank-sync claims anywhere in UI copy.
- Don't hardcode light-only hex backgrounds on surfaces or charts; bind to CSS theme variables or explicit `resolvedTheme` light/dark pairs.
- Don't increase card or button corner radii into pill-heavy shapes; keep `--radius` anchored at `6px` (`2px` for inner tracks and stamps).
Full: .impeccable/design-full.md (read a section when you need its detail)
