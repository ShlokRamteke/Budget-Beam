"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import moment from "moment";
import { Loader2, Search, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useCurrency } from "@/components/currency-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applySmartFilter } from "@/lib/pacing";

function ExpenseListTable({
  expensesList = [],
  refreshData,
  title = "Latest Expenses",
  showFilter = false,
  isLoading = false,
}) {
  const { currency, formatAmount } = useCurrency();
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [smartFilter, setSmartFilter] = useState(null);
  const [smartBudgets, setSmartBudgets] = useState([]);
  const [smartLoading, setSmartLoading] = useState(false);
  const [smartError, setSmartError] = useState("");

  const hasBudgetCol = expensesList.some((item) => item?.budgetName);

  const filteredExpenses = useMemo(() => {
    if (smartFilter) {
      return applySmartFilter(expensesList, smartFilter);
    }
    const q = query.trim().toLowerCase();
    if (!q) return expensesList;
    return expensesList.filter(
      (item) =>
        item?.name?.toLowerCase().includes(q) ||
        item?.budgetName?.toLowerCase().includes(q) ||
        item?.createdAt?.toLowerCase().includes(q)
    );
  }, [expensesList, query, smartFilter]);

  const budgetNameById = useMemo(() => {
    const map = new Map();
    smartBudgets.forEach((b) => map.set(Number(b.id), b.name));
    expensesList.forEach((e) => {
      if (e?.budgetId && e?.budgetName) map.set(Number(e.budgetId), e.budgetName);
    });
    return map;
  }, [smartBudgets, expensesList]);

  const filterChips = useMemo(() => {
    if (!smartFilter) return [];
    const chips = [];
    if (smartFilter.budgetIds?.length) {
      const names = smartFilter.budgetIds
        .map((id) => budgetNameById.get(Number(id)) || `Envelope #${id}`)
        .join(", ");
      chips.push(`Envelope: ${names}`);
    }
    if (smartFilter.minAmount !== null && smartFilter.minAmount !== undefined) {
      chips.push(`Min: ${formatAmount(smartFilter.minAmount)}`);
    }
    if (smartFilter.maxAmount !== null && smartFilter.maxAmount !== undefined) {
      chips.push(`Max: ${formatAmount(smartFilter.maxAmount)}`);
    }
    if (smartFilter.dateFrom || smartFilter.dateTo) {
      chips.push(
        `Dates: ${smartFilter.dateFrom || "any"} → ${smartFilter.dateTo || "any"}`
      );
    }
    if (smartFilter.textQuery) {
      chips.push(`Contains: "${smartFilter.textQuery}"`);
    }
    return chips;
  }, [smartFilter, budgetNameById, formatAmount]);

  const runSmartFilter = async () => {
    const q = query.trim();
    if (!q || smartLoading) return;

    setSmartLoading(true);
    setSmartError("");
    try {
      const res = await fetch("/api/ai/query-filter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          currencyCode: currency.code,
          todayIso: moment().format("YYYY-MM-DD"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSmartError(
          data?.error || "Smart filter unavailable. Keyword filtering remains active."
        );
        return;
      }
      setSmartBudgets(data.budgets || []);
      setSmartFilter(data.filter);
    } catch {
      setSmartError("Network error. Keyword filtering remains active.");
    } finally {
      setSmartLoading(false);
    }
  };

  const clearSmartFilter = () => {
    setSmartFilter(null);
    setSmartError("");
    setQuery("");
  };

  const deleteExpense = async (expense) => {
    setDeletingId(expense.id);
    try {
      const res = await fetch(`/api/expenses/${encodeURIComponent(expense.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error || "Could not delete expense.");
        return;
      }

      toast.success(`Deleted "${expense.name}".`);
      refreshData?.();
    } catch {
      toast.error("Could not delete expense.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="rounded-md border border-border bg-surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {filteredExpenses.length}{" "}
            {filteredExpenses.length === 1 ? "entry" : "entries"} recorded
          </p>
        </div>

        {showFilter && (
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (smartFilter) setSmartFilter(null);
                  if (smartError) setSmartError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && query.trim()) {
                    e.preventDefault();
                    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                    runSmartFilter();
                  }
                }}
                placeholder='Search or "food over 500 this month"'
                aria-label="Filter expenses"
                className="h-9 pl-8 text-sm bg-background"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!query.trim() || smartLoading}
              onClick={runSmartFilter}
              className="h-9 gap-1.5 shrink-0"
            >
              {smartLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              )}
              Smart filter
            </Button>
          </div>
        )}
      </div>

      {showFilter && (smartFilter || smartError) && (
        <div className="border-b border-border bg-background/60 px-5 py-2.5 space-y-1.5">
          {smartError && (
            <p role="alert" className="text-xs text-stamp">
              {smartError}
            </p>
          )}
          {smartFilter && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {smartFilter.summaryLabel}
              </span>
              {filterChips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center rounded-sm border border-primary/30 bg-accent px-2 py-0.5 font-mono text-xs text-primary"
                >
                  {chip}
                </span>
              ))}
              <button
                type="button"
                onClick={clearSmartFilter}
                className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface px-2 py-0.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-3 w-3" />
                Clear smart filter
              </button>
            </div>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="p-5 space-y-3">
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-10 w-full rounded-sm bg-muted/60 animate-pulse"
            />
          ))}
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="px-6 py-10 text-center text-sm text-muted-foreground">
          {smartFilter
            ? `No expenses matching smart filter "${smartFilter.summaryLabel}".`
            : query.trim()
            ? `No expenses matching "${query.trim()}".`
            : "No expenses recorded yet."}
        </div>
      ) : (
        <div
          className="ledger-table-wrapper max-h-[480px]"
          tabIndex={0}
          role="region"
          aria-label={title}
        >
          <table className="ledger-table w-full text-sm">
            <thead className="sticky top-0 z-10 bg-secondary">
              <tr className="border-b border-border text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-5 py-3">
                  Expense
                </th>
                {hasBudgetCol && (
                  <th scope="col" className="px-4 py-3">
                    Envelope
                  </th>
                )}
                <th scope="col" className="px-4 py-3 text-right">
                  Amount
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Date
                </th>
                <th scope="col" className="px-5 py-3 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {filteredExpenses.map((expense) => (
                <tr
                  key={expense.id}
                  className="hover:bg-secondary/35 transition-colors"
                >
                  <th
                    scope="row"
                    className="px-5 py-3.5 text-left font-medium text-foreground"
                  >
                    {expense.name}
                  </th>
                  {hasBudgetCol && (
                    <td
                      data-label="Envelope"
                      className="px-4 py-3.5 text-muted-foreground"
                    >
                      {expense.budgetId ? (
                        <Link
                          href={`/dashboard/expenses/${expense.budgetId}`}
                          className="inline-flex items-center rounded-sm border border-border bg-background px-2 py-0.5 text-xs font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                        >
                          {expense.budgetName}
                        </Link>
                      ) : (
                        <span>{expense.budgetName || "—"}</span>
                      )}
                    </td>
                  )}
                  <td
                    data-label="Amount"
                    className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums text-foreground"
                  >
                    {formatAmount(expense.amount)}
                  </td>
                  <td
                    data-label="Date"
                    className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {expense.createdAt}
                  </td>
                  <td data-label="Action" className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={deletingId === expense.id}
                      onClick={() => deleteExpense(expense)}
                      aria-label={`Delete expense ${expense.name}`}
                      className="inline-flex items-center justify-center rounded-sm p-1.5 text-muted-foreground hover:bg-stamp/10 hover:text-stamp transition-colors disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default ExpenseListTable;
