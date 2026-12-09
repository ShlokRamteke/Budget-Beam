"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { BudgetBeamLogo } from "@/components/budget-beam-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { CurrencySwitcher } from "@/components/currency-switcher";

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-foreground">
      {/* Left Dispatch Column */}
      <aside className="lg:col-span-5 bg-primary text-primary-foreground border-b-2 lg:border-b-0 lg:border-r-2 border-foreground p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/90 hover:text-primary-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to overview
          </Link>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm border border-primary-foreground/30 bg-primary-foreground/10">
            ENV-AUTH
          </span>
        </div>

        <div className="space-y-6 my-auto py-4">
          <BudgetBeamLogo inverted />

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {title}
          </h1>

          <p className="max-w-[44ch] text-base text-primary-foreground/90 leading-relaxed">
            {subtitle}
          </p>

          <ul className="space-y-2.5 text-sm text-primary-foreground/90 pt-4 border-t border-primary-foreground/25">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Create named budget envelopes with custom icon tags</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Track every expense against its envelope ceiling</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Switch display currency across ₹ INR, USD, EUR, or GBP</span>
            </li>
          </ul>
        </div>

        <p className="text-xs font-medium text-primary-foreground/80">
          Personal budget envelopes &amp; expense ledger
        </p>
      </aside>

      {/* Right Auth Form Column */}
      <main className="lg:col-span-7 bg-background flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-end gap-2">
          <CurrencySwitcher compact />
          <ThemeToggle />
        </div>

        <div className="my-auto flex items-center justify-center py-8">
          <div className="w-full max-w-md flex flex-col items-center">
            {children}
          </div>
        </div>

        <div className="text-center text-xs text-muted-foreground">
          Protected personal workspace powered by Clerk authentication.
        </div>
      </main>
    </div>
  );
}
