"use client";

import React, { useMemo } from "react";
import { useCurrency } from "@/components/currency-provider";
import { cn } from "@/lib/utils";

function CardInfo({ budgetList, isLoading = false }) {
  const { formatAmount } = useCurrency();

  const { totalBudget, totalSpend, remaining, utilizationPct } = useMemo(() => {
    let budgetSum = 0;
    let spendSum = 0;

    (budgetList || []).forEach((item) => {
      budgetSum += Number(item.amount || 0);
      spendSum += Number(item.totalSpend || 0);
    });

    const rem = budgetSum - spendSum;
    const pct = budgetSum > 0 ? Math.round((spendSum / budgetSum) * 100) : 0;
    return {
      totalBudget: budgetSum,
      totalSpend: spendSum,
      remaining: rem,
      utilizationPct: pct,
    };
  }, [budgetList]);

  if (isLoading) {
    return (
      <div className="mt-6 h-[106px] w-full rounded-md border border-border bg-muted/60 animate-pulse" />
    );
  }

  const isOver = remaining < 0;

  return (
    <section
      aria-label="Budget summary totals"
      className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border rounded-md border border-border bg-surface"
    >
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Total Budget
        </p>
        <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
          {formatAmount(totalBudget)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Allocated across {budgetList?.length || 0}{" "}
          {budgetList?.length === 1 ? "envelope" : "envelopes"}
        </p>
      </div>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Total Spend
        </p>
        <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
          {formatAmount(totalSpend)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          <span className="font-mono font-semibold text-foreground tabular-nums">
            {utilizationPct}%
          </span>{" "}
          of total budget used
        </p>
      </div>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {isOver ? "Overspent" : "Remaining"}
        </p>
        <p
          className={cn(
            "mt-2 font-mono text-2xl font-bold tabular-nums",
            isOver ? "text-stamp" : "text-clearance"
          )}
        >
          {isOver
            ? `-${formatAmount(Math.abs(remaining))}`
            : formatAmount(remaining)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {isOver ? "Exceeds total envelope cap" : "Available runway"}
        </p>
      </div>

      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Active Envelopes
        </p>
        <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-foreground">
          {budgetList?.length || 0}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Category spending limits
        </p>
      </div>
    </section>
  );
}

export default CardInfo;
