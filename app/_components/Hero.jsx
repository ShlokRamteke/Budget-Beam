"use client";

import React from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ParcelLedgerPreview } from "@/app/_components/ParcelLedgerPreview";

function Hero() {
  const { isSignedIn } = useUser();

  return (
    <section className="bg-background border-b-2 border-foreground/15">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Thesis Column */}
          <div className="lg:col-span-5 lg:pt-4 space-y-6 min-w-0">
            <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] leading-[1.03] text-foreground sm:text-5xl lg:text-[3.4rem]">
              Give every expense a budget envelope before it leaves.
            </h1>

            <p className="max-w-[48ch] text-base sm:text-lg leading-relaxed text-muted-foreground">
              BudgetBeam anchors daily spending inside named category budgets so
              you can check total allocation, actual spend, and exact remaining
              runway in seconds—defaulting to ₹ INR with instant multi-currency
              switching.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                id="hero-primary-action"
                href={isSignedIn ? "/dashboard" : "/sign-up"}
              >
                <Button
                  size="lg"
                  className="h-12 px-6 text-base font-semibold gap-2 border-2 border-foreground shadow-sm"
                >
                  {isSignedIn ? "Open your dashboard" : "Start your ledger"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              {!isSignedIn && (
                <Link href="/sign-in">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 px-5 text-base font-semibold border-2 border-foreground/30 bg-surface hover:bg-secondary"
                  >
                    Sign in
                  </Button>
                </Link>
              )}
            </div>

            <div className="border-t-2 border-foreground/15 pt-5 space-y-2.5 text-sm text-foreground/90">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-clearance" />
                <span>Named category budgets with custom icon badges</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-clearance" />
                <span>Live budget-vs-spend chart &amp; drill-down expense ledger</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-clearance" />
                <span>Switch display currency cleanly across ₹, $, €, and £</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Parcel Ledger Workbench */}
          <div className="lg:col-span-7 min-w-0">
            <ParcelLedgerPreview />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
