"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { desc, eq } from "drizzle-orm";
import { Plus, Upload } from "lucide-react";
import { db } from "@/Utils/dbConfig";
import { Budgets, Expenses } from "@/Utils/schema";
import ExpenseListTable from "./_components/ExpenseListTable";
import { Button } from "@/components/ui/button";

function ExpensesScreen() {
  const [expensesList, setExpensesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isLoaded } = useUser();

  useEffect(() => {
    if (isLoaded && user?.primaryEmailAddress?.emailAddress) {
      getAllExpenses();
    } else if (isLoaded && !user) {
      setIsLoading(false);
    }
  }, [isLoaded, user]);

  const getAllExpenses = async () => {
    setIsLoading(true);
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;

      const result = await db
        .select({
          id: Expenses.id,
          name: Expenses.name,
          amount: Expenses.amount,
          createdAt: Expenses.createdAt,
          budgetName: Budgets.name,
          budgetId: Budgets.id,
        })
        .from(Budgets)
        .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(eq(Budgets.createdBy, email))
        .orderBy(desc(Expenses.id));

      setExpensesList(result || []);
    } catch {
      setExpensesList([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            My Expenses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse, filter, and manage every expense across your budget
            envelopes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard/expenses/import">
            <Button className="gap-1.5 font-semibold">
              <Upload className="h-4 w-4" />
              Bulk Import
            </Button>
          </Link>
          <Link href="/dashboard/budgets">
            <Button variant="outline" className="gap-1.5 font-semibold border-foreground/25 bg-surface">
              <Plus className="h-4 w-4" />
              Add via Budget
            </Button>
          </Link>
        </div>
      </div>

      <ExpenseListTable
        title="All Recorded Expenses"
        showFilter
        isLoading={isLoading}
        refreshData={() => getAllExpenses()}
        expensesList={expensesList}
      />
    </div>
  );
}

export default ExpensesScreen;
