"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/Utils/dbConfig";
import { Expenses } from "@/Utils/schema";
import { useCurrency } from "@/components/currency-provider";
import { Input } from "@/components/ui/input";

function ExpenseListTable({
  expensesList = [],
  refreshData,
  title = "Latest Expenses",
  showFilter = false,
  isLoading = false,
}) {
  const { formatAmount } = useCurrency();
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const hasBudgetCol = expensesList.some((item) => item?.budgetName);

  const filteredExpenses = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return expensesList;
    return expensesList.filter(
      (item) =>
        item?.name?.toLowerCase().includes(q) ||
        item?.budgetName?.toLowerCase().includes(q) ||
        item?.createdAt?.toLowerCase().includes(q)
    );
  }, [expensesList, query]);

  const deleteExpense = async (expense) => {
    setDeletingId(expense.id);
    try {
      const result = await db
        .delete(Expenses)
        .where(eq(Expenses.id, expense.id))
        .returning();

      if (result) {
        toast.success(`Deleted "${expense.name}".`);
        refreshData?.();
      }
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
          <p className="text-xs text-muted-foreground">
            {filteredExpenses.length}{" "}
            {filteredExpenses.length === 1 ? "entry" : "entries"} recorded
          </p>
        </div>

        {showFilter && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name or budget..."
              aria-label="Filter expenses"
              className="h-9 pl-8 text-sm bg-background"
            />
          </div>
        )}
      </div>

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
          {query.trim()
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
