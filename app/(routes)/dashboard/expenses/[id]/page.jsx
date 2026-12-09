"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/Utils/dbConfig";
import { Budgets, Expenses } from "@/Utils/schema";
import BudgetItem from "../../budgets/_components/BudgetItem";
import AddExpense from "../_components/AddExpense";
import ExpenseListTable from "../_components/ExpenseListTable";
import EditBudget from "../_components/EditBudget";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

function BudgetExpensesScreen({ params }) {
  const { user, isLoaded } = useUser();
  const [budgetInfo, setBudgetInfo] = useState(null);
  const [expensesList, setExpensesList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && user?.primaryEmailAddress?.emailAddress) {
      getBudgetInfo();
    } else if (isLoaded && !user) {
      setIsLoading(false);
    }
  }, [isLoaded, user, params.id]);

  const getBudgetInfo = async () => {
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
        .where(
          and(eq(Budgets.createdBy, email), eq(Budgets.id, Number(params.id)))
        )
        .groupBy(Budgets.id);

      setBudgetInfo(result?.[0] || null);
      await getExpensesList();
    } catch {
      setBudgetInfo(null);
    } finally {
      setIsLoading(false);
    }
  };

  const getExpensesList = async () => {
    try {
      const result = await db
        .select()
        .from(Expenses)
        .where(eq(Expenses.budgetId, Number(params.id)))
        .orderBy(desc(Expenses.id));
      setExpensesList(result || []);
    } catch {
      setExpensesList([]);
    }
  };

  const deleteBudget = async () => {
    try {
      await db
        .delete(Expenses)
        .where(eq(Expenses.budgetId, Number(params.id)))
        .returning();

      await db
        .delete(Budgets)
        .where(eq(Budgets.id, Number(params.id)))
        .returning();

      toast.success("Budget envelope deleted.");
      router.replace("/dashboard/budgets");
    } catch {
      toast.error("Could not delete budget.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => router.back()}
            aria-label="Go back"
            className="border-foreground/25 bg-surface"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {budgetInfo?.name || "Budget Ledger"}
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Inspect spend, log new expenses, or adjust this envelope.
            </p>
          </div>
        </div>

        {budgetInfo && (
          <div className="flex items-center gap-2.5">
            <EditBudget
              budgetInfo={budgetInfo}
              refreshData={() => getBudgetInfo()}
            />

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="gap-2 font-semibold">
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-surface border-border">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display font-bold">
                    Delete &ldquo;{budgetInfo.name}&rdquo;?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. It will permanently delete this
                    budget envelope and all expenses logged inside it.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={deleteBudget}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete Budget
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5">
          {isLoading ? (
            <div className="h-[164px] w-full rounded-md border border-border bg-muted/60 animate-pulse" />
          ) : budgetInfo ? (
            <BudgetItem budget={budgetInfo} />
          ) : (
            <div className="rounded-md border border-border bg-surface p-6 text-sm text-muted-foreground">
              Budget envelope not found or you do not have access to view it.
            </div>
          )}

          <AddExpense
            budgetId={params.id}
            user={user}
            refreshData={() => getBudgetInfo()}
          />
        </div>

        <div className="lg:col-span-7">
          <ExpenseListTable
            title="Envelope Expenses"
            showFilter
            isLoading={isLoading}
            expensesList={expensesList}
            refreshData={() => getBudgetInfo()}
          />
        </div>
      </div>
    </div>
  );
}

export default BudgetExpensesScreen;
