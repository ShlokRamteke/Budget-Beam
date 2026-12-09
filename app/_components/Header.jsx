"use client";

import React from "react";
import Link from "next/link";
import { UserButton, useUser } from "@clerk/nextjs";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BudgetBeamLogo } from "@/components/budget-beam-logo";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

function Header() {
  const { isSignedIn } = useUser();

  return (
    <header className="sticky top-0 z-40 border-b-2 border-foreground/15 bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
        <div className="flex items-center gap-8 min-w-0">
          <Link
            href="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm shrink-0"
            aria-label="BudgetBeam home"
          >
            <BudgetBeamLogo compact />
          </Link>
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground"
          >
            <a
              href="#ledger-demo"
              className="hover:text-foreground transition-colors"
            >
              Live ledger
            </a>
            <a
              href="#how-it-works"
              className="hover:text-foreground transition-colors"
            >
              Envelope structure
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <CurrencySwitcher compact />
          <ThemeToggle />
          {isSignedIn ? (
            <div className="flex items-center gap-2">
              <Link href="/dashboard">
                <Button
                  size="sm"
                  className="sm:h-10 sm:px-4 gap-1 font-semibold border border-foreground/20 text-xs sm:text-sm"
                >
                  Dashboard
                  <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </Button>
              </Link>
              <UserButton afterSignOutUrl="/" />
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Link href="/sign-in" className="hidden sm:inline-flex">
                <Button variant="ghost" className="font-semibold">
                  Sign in
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button
                  size="sm"
                  className="sm:h-10 sm:px-4 px-2.5 gap-1 font-semibold border border-foreground/20 text-xs sm:text-sm whitespace-nowrap"
                >
                  Get Started
                  <ArrowUpRight className="hidden sm:inline-block h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
