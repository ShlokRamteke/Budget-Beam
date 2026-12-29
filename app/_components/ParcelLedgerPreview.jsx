"use client";

import React, { useMemo, useState } from "react";
import {
  ShoppingBasket,
  TrainFront,
  Zap,
  Utensils,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useCurrency } from "@/components/currency-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Conversion multipliers relative to INR so sample figures stay realistic in any currency
const SCALE_FROM_INR = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0095,
};

const INITIAL_ENVELOPES = [
  {
    id: "groceries",
    code: "ENV-01",
    name: "Groceries & Pantry",
    iconKey: "groceries",
    budgetInr: 12000,
    expenses: [
      { id: "g1", name: "Weekly produce market", amountInr: 2150, date: "06/12/2026" },
      { id: "g2", name: "Rice, lentils & staples", amountInr: 3400, date: "03/12/2026" },
      { id: "g3", name: "Dairy & bakery run", amountInr: 1250, date: "01/12/2026" },
    ],
  },
  {
    id: "transit",
    code: "ENV-02",
    name: "Transit & Commute",
    iconKey: "transit",
    budgetInr: 4500,
    expenses: [
      { id: "t1", name: "Metro smart card top-up", amountInr: 1500, date: "05/12/2026" },
      { id: "t2", name: "Fuel refill", amountInr: 1950, date: "02/12/2026" },
    ],
  },
  {
    id: "utilities",
    code: "ENV-03",
    name: "Home & Utilities",
    iconKey: "utilities",
    budgetInr: 8000,
    expenses: [
      { id: "u1", name: "Electricity bill", amountInr: 3650, date: "04/12/2026" },
      { id: "u2", name: "Fiber internet", amountInr: 1199, date: "01/12/2026" },
    ],
  },
  {
    id: "dining",
    code: "ENV-04",
    name: "Dining & Coffee",
    iconKey: "dining",
    budgetInr: 4000,
    expenses: [
      { id: "d1", name: "Filter coffee & snacks", amountInr: 680, date: "07/12/2026" },
      { id: "d2", name: "Dinner with friends", amountInr: 2450, date: "04/12/2026" },
      { id: "d3", name: "Lunch parcel", amountInr: 1120, date: "02/12/2026" },
    ],
  },
];

const ICONS = {
  groceries: ShoppingBasket,
  transit: TrainFront,
  utilities: Zap,
  dining: Utensils,
};

export function ParcelLedgerPreview() {
  const { currency, formatAmount } = useCurrency();
  const [envelopes, setEnvelopes] = useState(INITIAL_ENVELOPES);
  const [activeId, setActiveId] = useState("groceries");
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");

  const scale = SCALE_FROM_INR[currency.code] ?? 1;

  const toDisplay = (inrVal) => {
    const raw = inrVal * scale;
    if (currency.code === "INR") return Math.round(raw);
    return Math.round(raw * 100) / 100;
  };

  const toInr = (displayVal) => {
    const num = Number(displayVal);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return num / scale;
  };

  const activeEnvelope = useMemo(
    () => envelopes.find((e) => e.id === activeId) || envelopes[0],
    [envelopes, activeId]
  );

  const totalSpentInr = activeEnvelope.expenses.reduce(
    (sum, item) => sum + item.amountInr,
    0
  );
  const remainingInr = activeEnvelope.budgetInr - totalSpentInr;
  const pctRaw =
    activeEnvelope.budgetInr > 0
      ? (totalSpentInr / activeEnvelope.budgetInr) * 100
      : 0;
  const pctClamped = Math.min(100, Math.max(0, pctRaw));
  const isOver = remainingInr < 0;

  const handleAddSample = (e) => {
    e.preventDefault();
    const cleanName = expenseName.trim();
    const convertedInr = toInr(expenseAmount);
    if (!cleanName || convertedInr <= 0) return;

    setEnvelopes((prev) =>
      prev.map((env) =>
        env.id === activeEnvelope.id
          ? {
              ...env,
              expenses: [
                {
                  id: `sample-${Date.now()}`,
                  name: cleanName,
                  amountInr: convertedInr,
                  date: "08/12/2026",
                },
                ...env.expenses,
              ],
            }
          : env
      )
    );
    setExpenseName("");
    setExpenseAmount("");
  };

  const handleDeleteSample = (expenseId) => {
    setEnvelopes((prev) =>
      prev.map((env) =>
        env.id === activeEnvelope.id
          ? {
              ...env,
              expenses: env.expenses.filter((item) => item.id !== expenseId),
            }
          : env
      )
    );
  };

  const handleAdjustBudget = (deltaDisplay) => {
    const deltaInr = deltaDisplay / scale;
    setEnvelopes((prev) =>
      prev.map((env) =>
        env.id === activeEnvelope.id
          ? {
              ...env,
              budgetInr: Math.max(Math.round(500 / scale) * scale, env.budgetInr + deltaInr),
            }
          : env
      )
    );
  };

  const handleReset = () => {
    setEnvelopes(INITIAL_ENVELOPES);
    setExpenseName("");
    setExpenseAmount("");
  };

  const stepAmount = currency.code === "INR" ? 1000 : 15;
  const ActiveIcon = ICONS[activeEnvelope.iconKey] || ShoppingBasket;

  return (
    <div
      id="ledger-demo"
      className="rounded-md border-2 border-foreground bg-surface shadow-ledger dark:shadow-ledger-dark overflow-hidden"
    >
      {/* Two-ink dispatch header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-foreground bg-primary px-4 py-3 text-primary-foreground">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="whitespace-nowrap shrink-0 font-mono text-xs font-bold tracking-wider uppercase px-2 py-0.5 rounded-sm bg-primary-foreground/15 border border-primary-foreground/30">
            Sample Ledger
          </span>
          <span className="font-display font-bold text-sm sm:text-base truncate">
            Interactive Envelope Preview
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-xs font-semibold opacity-90 whitespace-nowrap">
            {currency.code} ({currency.symbol})
          </span>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset sample ledger"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded-sm border border-primary-foreground/30 px-2 py-1 text-xs font-medium hover:bg-primary-foreground/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Envelope Tabs */}
      <div
        role="tablist"
        aria-label="Sample budget envelopes"
        className="grid grid-cols-2 sm:grid-cols-4 border-b border-border bg-secondary/55"
      >
        {envelopes.map((env) => {
          const Icon = ICONS[env.iconKey] || ShoppingBasket;
          const spent = env.expenses.reduce((s, x) => s + x.amountInr, 0);
          const over = spent > env.budgetInr;
          const selected = env.id === activeEnvelope.id;

          return (
            <button
              key={env.id}
              role="tab"
              type="button"
              aria-selected={selected}
              onClick={() => setActiveId(env.id)}
              className={cn(
                "flex flex-col items-start gap-1 px-3 py-2.5 text-left border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                selected
                  ? "bg-surface border-primary text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-surface/60 hover:text-foreground"
              )}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="font-mono text-[11px] font-semibold opacity-80">
                  {env.code}
                </span>
                {over && (
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.2 rounded-sm bg-stamp text-stamp-foreground">
                    OVER
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 w-full">
                <Icon className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="truncate text-xs font-semibold">
                  {env.name.split(" & ")[0]}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Envelope Parcel Body */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-sm border border-foreground/25 bg-accent text-primary">
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold leading-tight">
                {activeEnvelope.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                {activeEnvelope.expenses.length} recorded{" "}
                {activeEnvelope.expenses.length === 1 ? "entry" : "entries"} ·
                Try logging or adjusting cap below
              </p>
            </div>
          </div>

          <span
            className={cn(
              "font-mono text-xs font-bold uppercase px-2.5 py-1 rounded-sm border transition-colors duration-200 whitespace-nowrap",
              isOver
                ? "bg-stamp/15 text-stamp border-stamp/40"
                : "bg-clearance/15 text-clearance border-clearance/40"
            )}
          >
            {isOver ? "Over Limit" : "On Track"}
          </span>
        </div>

        {/* Three-cell parcel tally */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border rounded-sm border border-border bg-background/70">
          <div className="p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Allocated
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleAdjustBudget(-stepAmount)}
                  aria-label="Decrease sample budget"
                  className="h-5 w-5 rounded-sm border border-border text-xs font-bold hover:bg-secondary flex items-center justify-center"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => handleAdjustBudget(stepAmount)}
                  aria-label="Increase sample budget"
                  className="h-5 w-5 rounded-sm border border-border text-xs font-bold hover:bg-secondary flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>
            <p className="mt-1 font-mono text-base sm:text-lg font-bold tabular-nums">
              {formatAmount(toDisplay(activeEnvelope.budgetInr))}
            </p>
          </div>

          <div className="p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Spent
            </span>
            <p className="mt-1 font-mono text-base sm:text-lg font-bold tabular-nums text-foreground">
              {formatAmount(toDisplay(totalSpentInr))}
            </p>
          </div>

          <div className="p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {isOver ? "Overspent" : "Remaining"}
            </span>
            <p
              className={cn(
                "mt-1 font-mono text-base sm:text-lg font-bold tabular-nums",
                isOver ? "text-stamp" : "text-clearance"
              )}
            >
              {formatAmount(toDisplay(Math.abs(remainingInr)))}
            </p>
          </div>
        </div>

        {/* Calibrated allocation bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="font-medium">Envelope utilization</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">
              {Math.round(pctRaw)}% used
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-sm border border-foreground/25 bg-secondary">
            <div
              className={cn(
                "h-full transition-all duration-300",
                isOver ? "bg-stamp" : pctRaw > 85 ? "bg-stamp/85" : "bg-primary"
              )}
              style={{ width: `${pctClamped}%` }}
            />
          </div>
        </div>

        {/* Interactive quick-log form */}
        <form
          onSubmit={handleAddSample}
          className="grid grid-cols-1 sm:grid-cols-[1fr_132px_auto] gap-2 pt-1"
        >
          <Input
            value={expenseName}
            onChange={(e) => setExpenseName(e.target.value)}
            placeholder="Sample expense (e.g. Coffee)"
            aria-label="Sample expense name"
            className="h-9 bg-background border-foreground/25 text-sm"
          />
          <Input
            type="number"
            min="1"
            step="any"
            value={expenseAmount}
            onChange={(e) => setExpenseAmount(e.target.value)}
            placeholder={`Amount ${currency.symbol}`}
            aria-label="Sample expense amount"
            className="h-9 bg-background border-foreground/25 font-mono text-sm tabular-nums"
          />
          <Button
            type="submit"
            size="sm"
            disabled={!expenseName.trim() || !expenseAmount}
            className="h-9 gap-1.5 font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            Log sample
          </Button>
        </form>

        {/* Mini slip table */}
        <div className="border-t-2 border-dashed border-border pt-3">
          <div className="max-h-[156px] overflow-x-auto overflow-y-auto">
            <table className="w-full text-sm min-w-0">
              <thead>
                <tr className="border-b border-border text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="pb-1.5 font-semibold">Item</th>
                  <th className="pb-1.5 font-semibold text-right">Amount</th>
                  <th className="pb-1.5 font-semibold text-right">Date</th>
                  <th className="pb-1.5 w-8 text-right font-semibold">
                    <span className="sr-only">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {activeEnvelope.expenses.map((item) => (
                  <tr key={item.id} className="group">
                    <td className="py-2 pr-2 font-medium text-foreground">
                      {item.name}
                    </td>
                    <td className="py-2 px-2 text-right font-mono text-xs sm:text-sm font-semibold tabular-nums">
                      {formatAmount(toDisplay(item.amountInr))}
                    </td>
                    <td className="py-2 pl-2 text-right font-mono text-xs text-muted-foreground tabular-nums">
                      {item.date}
                    </td>
                    <td className="py-2 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteSample(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-muted-foreground hover:text-stamp transition-colors rounded-sm"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {activeEnvelope.expenses.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-4 text-center text-xs text-muted-foreground"
                    >
                      Envelope cleared. Log a sample expense above to test the math.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
