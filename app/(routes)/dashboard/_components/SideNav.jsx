"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import { LayoutGrid, PiggyBank, ReceiptText, ArrowLeft } from "lucide-react";
import { BudgetBeamLogo } from "@/components/budget-beam-logo";
import { cn } from "@/lib/utils";

export const DASHBOARD_NAV_ITEMS = [
  {
    id: "dashboard",
    name: "Overview",
    icon: LayoutGrid,
    path: "/dashboard",
  },
  {
    id: "budgets",
    name: "Budgets",
    icon: PiggyBank,
    path: "/dashboard/budgets",
  },
  {
    id: "expenses",
    name: "Expenses",
    icon: ReceiptText,
    path: "/dashboard/expenses",
  },
];

function SideNav({ onNavigate }) {
  const pathname = usePathname();
  const { user } = useUser();

  const isActive = (itemPath) => {
    if (itemPath === "/dashboard") return pathname === "/dashboard";
    return pathname === itemPath || pathname?.startsWith(`${itemPath}/`);
  };

  return (
    <aside
      aria-label="Dashboard navigation"
      className="flex h-full flex-col justify-between border-r border-border bg-surface p-5"
    >
      <div>
        <div className="flex items-center justify-between pb-5 border-b border-border">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            <BudgetBeamLogo />
          </Link>
        </div>

        <nav className="mt-5 space-y-1.5">
          {DASHBOARD_NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.path}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors border",
                  active
                    ? "bg-accent text-primary border-primary/30 font-semibold"
                    : "border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 pt-5 border-t border-border">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Landing overview</span>
          </Link>
        </div>
      </div>

      <div className="border-t border-border pt-4 flex items-center gap-3">
        <UserButton afterSignOutUrl="/" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {user?.fullName || "Account"}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user?.primaryEmailAddress?.emailAddress || "Signed in"}
          </p>
        </div>
      </div>
    </aside>
  );
}

export default SideNav;
