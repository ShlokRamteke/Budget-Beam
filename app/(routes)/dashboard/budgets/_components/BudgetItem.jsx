"use client";

import React from "react";
import Link from "next/link";
import { useCurrency } from "@/components/currency-provider";
import { cn } from "@/lib/utils";

function BudgetItem({ budget }) {
  const { formatAmount } = useCurrency();

  const allocated = Number(budget?.amount || 0);
  const spent = Number(budget?.totalSpend || 0);
  const remaining = allocated - spent;
  const isOver = remaining < 0;
  const rawPct = allocated > 0 ? (spent / allocated) * 100 : 0;
  const clampedPct = Math.min(100, Math.max(0, rawPct));
  const itemCount = Number(budget?.totalItem || 0);

  return (
    <Link
      href={`/dashboard/expenses/${budget?.id}`}
      className="block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <article className="rounded-md border border-border bg-surface p-5 transition-colors hover:border-primary/60 hover:bg-card">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-border bg-secondary text-xl"
            >
              {budget?.icon || "📦"}
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-display text-base font-bold text-foreground">
                {budget?.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {itemCount} {itemCount === 1 ? "expense" : "expenses"}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="font-mono text-base font-bold tabular-nums text-primary">
              {formatAmount(allocated)}
            </p>
            <p className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {Math.round(rawPct)}% used
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-mono tabular-nums text-muted-foreground">
              {formatAmount(spent)} spent
            </span>
            <span
              className={cn(
                "font-mono font-semibold tabular-nums",
                isOver ? "text-stamp" : "text-clearance"
              )}
            >
              {isOver
                ? `Over by ${formatAmount(Math.abs(remaining))}`
                : `${formatAmount(remaining)} left`}
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-sm border border-foreground/15 bg-secondary">
            <div
              className={cn(
                "h-full transition-all duration-300",
                isOver
                  ? "bg-stamp"
                  : rawPct >= 85
                  ? "bg-stamp/85"
                  : "bg-primary"
              )}
              style={{ width: `${clampedPct}%` }}
            />
          </div>
        </div>
      </article>
    </Link>
  );
}

export default BudgetItem;
