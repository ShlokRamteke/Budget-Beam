"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "./_components/Header";
import Hero from "./_components/Hero";
import { BudgetBeamLogo } from "@/components/budget-beam-logo";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { useCurrency } from "@/components/currency-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SAMPLE_MATRIX = [
  {
    code: "BB-01",
    category: "Groceries & Pantry",
    allocatedInr: 12000,
    spentInr: 6800,
    items: 3,
  },
  {
    code: "BB-02",
    category: "Home & Utilities",
    allocatedInr: 8000,
    spentInr: 4849,
    items: 2,
  },
  {
    code: "BB-03",
    category: "Transit & Commute",
    allocatedInr: 4500,
    spentInr: 3450,
    items: 2,
  },
  {
    code: "BB-04",
    category: "Dining & Coffee",
    allocatedInr: 4000,
    spentInr: 4250,
    items: 3,
  },
];

const SCALE_FROM_INR = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
};

export default function Home() {
  const { currency, formatAmount } = useCurrency();
  const scale = SCALE_FROM_INR[currency.code] ?? 1;

  const formatScaled = (inrVal) => {
    const raw = inrVal * scale;
    const rounded =
      currency.code === "INR" ? Math.round(raw) : Math.round(raw * 100) / 100;
    return formatAmount(rounded);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />

      <main className="flex-1">
        <Hero />

        {/* Band 1: Envelope Structure & Honest Ledger Matrix */}
        <section
          id="how-it-works"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Every rupee and dollar tied to a named bucket
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                Instead of dumping purchases into one undifferentiated feed,
                BudgetBeam routes every expense straight to the budget envelope
                it belongs to. One glance shows how much room remains—and flags
                the exact moment a category crosses its ceiling.
              </p>

              <dl className="divide-y divide-border border-y border-border">
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-sm text-foreground">
                    Create category envelopes
                  </dt>
                  <dd className="text-sm text-muted-foreground text-right">
                    Name, amount &amp; icon badge
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-sm text-foreground">
                    Log expenses in context
                  </dt>
                  <dd className="text-sm text-muted-foreground text-right">
                    Instant balance &amp; progress bar
                  </dd>
                </div>
                <div className="py-3.5 flex items-baseline justify-between gap-4">
                  <dt className="font-semibold text-sm text-foreground">
                    Compare across categories
                  </dt>
                  <dd className="text-sm text-muted-foreground text-right">
                    Allocated vs. spent bar chart
                  </dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-md border-2 border-foreground bg-surface overflow-hidden">
                <div className="flex items-center justify-between border-b border-border bg-secondary/60 px-4 py-3">
                  <span className="font-display font-bold text-sm">
                    Envelope Status Ledger
                  </span>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Synthetic Sample · {currency.code}
                  </span>
                </div>

                <div
                  className="ledger-table-wrapper"
                  tabIndex={0}
                  role="region"
                  aria-label="Sample budget envelope status table"
                >
                  <table className="ledger-table w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-background/60 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                        <th scope="col" className="px-4 py-3">
                          Envelope
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Allocated
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Spent
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Remaining
                        </th>
                        <th scope="col" className="px-4 py-3 text-right">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {SAMPLE_MATRIX.map((row) => {
                        const remaining = row.allocatedInr - row.spentInr;
                        const over = remaining < 0;
                        return (
                          <tr
                            key={row.code}
                            className="hover:bg-secondary/35 transition-colors"
                          >
                            <th
                              scope="row"
                              className="px-4 py-3.5 text-left font-medium text-foreground"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  {row.code}
                                </span>
                                <span>{row.category}</span>
                              </div>
                            </th>
                            <td
                              data-label="Allocated"
                              className="px-4 py-3.5 text-right font-mono tabular-nums"
                            >
                              {formatScaled(row.allocatedInr)}
                            </td>
                            <td
                              data-label="Spent"
                              className="px-4 py-3.5 text-right font-mono tabular-nums"
                            >
                              {formatScaled(row.spentInr)}
                            </td>
                            <td
                              data-label="Remaining"
                              className={cn(
                                "px-4 py-3.5 text-right font-mono font-semibold tabular-nums",
                                over ? "text-stamp" : "text-clearance"
                              )}
                            >
                              {over
                                ? `-${formatScaled(Math.abs(remaining))}`
                                : formatScaled(remaining)}
                            </td>
                            <td
                              data-label="Status"
                              className="px-4 py-3.5 text-right"
                            >
                              <span
                                className={cn(
                                  "inline-block font-mono text-[11px] font-bold uppercase px-2 py-0.5 rounded-sm border",
                                  over
                                    ? "bg-stamp/15 text-stamp border-stamp/40"
                                    : "bg-clearance/15 text-clearance border-clearance/40"
                                )}
                              >
                                {over ? "Over" : "Clear"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Band 2: Committed Postal Cobalt Dispatch Strip */}
        <section className="border-y-2 border-foreground bg-primary text-primary-foreground">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-8 space-y-3">
                <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Built for fast daily check-ins, day or night.
                </h2>
                <p className="max-w-[58ch] text-base sm:text-lg text-primary-foreground/85">
                  Switch between Uncoated Bone daylight and Carbon Press night
                  themes, flip display currency between ₹ INR, USD, EUR, or GBP,
                  and keep every budget and expense synced to your account.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <Link href="/sign-up">
                  <Button
                    size="lg"
                    className="h-12 px-6 font-semibold gap-2 bg-stamp text-stamp-foreground hover:bg-stamp/90 border-2 border-foreground"
                  >
                    Create free account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1.5">
            <BudgetBeamLogo compact />
            <p className="text-xs text-muted-foreground">
              BudgetBeam — Personal budget envelopes and expense ledger.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
            <Link
              href="/sign-in"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/sign-up"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Create account
            </Link>
            <Link
              href="/dashboard"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
            <CurrencySwitcher compact />
          </div>
        </div>
      </footer>
    </div>
  );
}
