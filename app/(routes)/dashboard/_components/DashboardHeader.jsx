"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { CurrencySwitcher } from "@/components/currency-switcher";
import { BudgetBeamLogo } from "@/components/budget-beam-logo";
import SideNav from "./SideNav";

function getPageTitle(pathname) {
  if (pathname === "/dashboard/budgets") return "Budgets";
  if (pathname === "/dashboard/expenses") return "Expenses";
  if (pathname?.startsWith("/dashboard/expenses/")) return "Budget Ledger";
  return "Overview";
}

function DashboardHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const title = getPageTitle(pathname);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden border-foreground/25 bg-background"
            >
              <Menu className="h-4 w-4" />
            </Button>
            <Link href="/dashboard" className="md:hidden">
              <BudgetBeamLogo compact showWordmark={false} />
            </Link>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-foreground">
              {title}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <CurrencySwitcher compact />
            <ThemeToggle />
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-foreground/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[82vw] h-full bg-surface shadow-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-4 rounded-sm p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
            <SideNav onNavigate={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}

export default DashboardHeader;
