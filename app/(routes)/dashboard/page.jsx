"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { ArrowRight, Plus, Upload } from "lucide-react";
import { db } from "@/Utils/dbConfig";
import { Budgets, Expenses } from "@/Utils/schema";
import CardInfo from "./_components/CardInfo";
import PacingStrip from "./_components/PacingStrip";
import BarChartDashboard from "./_components/BarChartDashboard";
import QuickLogBar from "./_components/QuickLogBar";
import BudgetItem from "./budgets/_components/BudgetItem";
import ExpenseListTable from "./expenses/_components/ExpenseListTable";
import { Button } from "@/components/ui/button";

function Dashboard() {
  const { user, isLoaded } = useUser();
  const [budgetList, setBudgetList] = useState([]);
  const [expensesList, setExpensesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && user?.primaryEmailAddress?.emailAddress) {
      getBudgetList();
    } else if (isLoaded && !user) {
      setIsLoading(false);
    }
  }, [isLoaded, user]);

  const getBudgetList = async () => {
    setIsLoading(true);
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      if (!email) return;

      const result = await db
        .select({
          ...getTableColumns(Budgets),
          totalSpend: sql`coalesce(sum(${Expenses.amount}), 0)`.mapWith(Number),
          totalItem: sql`count(${Expenses.id})`.mapWith(Number),
        })
        .from(Budgets)
        .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
        .where(eq(Budgets.createdBy, email))
        .groupBy(Budgets.id)
        .orderBy(desc(Budgets.id));

      setBudgetList(result || []);
      await getAllExpenses(email);
    } catch {
      setBudgetList([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getAllExpenses = async (emailArg) => {
    try {
      const email = emailArg || user?.primaryEmailAddress?.emailAddress;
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
    }
  };

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {user?.firstName ? `Welcome back, ${user.firstName}` : "Workspace Overview"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your active budget envelopes, recent spending, and remaining runway.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard/expenses/import">
            <Button variant="outline" className="gap-1.5 font-semibold border-foreground/25 bg-surface">
              <Upload className="h-4 w-4" />
              Bulk import
            </Button>
          </Link>
          <Link href="/dashboard/budgets">
            <Button className="gap-1.5 font-semibold">
              <Plus className="h-4 w-4" />
              Manage budgets
            </Button>
          </Link>
        </div>
      </div>

      <QuickLogBar budgetList={budgetList} refreshData={() => getBudgetList()} />

      <CardInfo budgetList={budgetList} isLoading={isLoading} />

      <PacingStrip budgetList={budgetList} isLoading={isLoading} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <BarChartDashboard budgetList={budgetList} />

          <ExpenseListTable
            expensesList={expensesList}
            refreshData={() => getBudgetList()}
            title="Latest Expenses"
            isLoading={isLoading}
          />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">
              Latest Budgets
            </h2>
            <Link
              href="/dashboard/budgets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-[156px] w-full rounded-md border border-border bg-muted/60 animate-pulse"
                />
              ))}
            </div>
          ) : budgetList.length > 0 ? (
            <div className="space-y-4">
              {budgetList.map((budget) => (
                <BudgetItem budget={budget} key={budget.id} />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-border bg-surface p-6 text-center space-y-3">
              <p className="text-sm font-medium text-foreground">
                No budget envelopes yet
              </p>
              <p className="text-xs text-muted-foreground">
                Create a category budget to start tracking expenses.
              </p>
              <Link href="/dashboard/budgets" className="inline-block">
                <Button size="sm" variant="outline">
                  Create first budget
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
