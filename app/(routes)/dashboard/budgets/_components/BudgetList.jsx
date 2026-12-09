"use client";

import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/Utils/dbConfig";
import { Budgets, Expenses } from "@/Utils/schema";
import CreateBudget from "./CreateBudget";
import BudgetItem from "./BudgetItem";

function BudgetList() {
  const [budgetList, setBudgetList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user, isLoaded } = useUser();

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
    } catch {
      setBudgetList([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mt-6">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <CreateBudget refreshData={() => getBudgetList()} />

        {isLoading ? (
          [1, 2, 3, 4, 5].map((item) => (
            <div
              key={item}
              className="h-[156px] w-full rounded-md border border-border bg-muted/60 animate-pulse"
            />
          ))
        ) : budgetList.length > 0 ? (
          budgetList.map((budget) => (
            <BudgetItem budget={budget} key={budget.id} />
          ))
        ) : (
          <div className="md:col-span-1 xl:col-span-2 flex flex-col justify-center rounded-md border border-border bg-surface p-6">
            <h2 className="font-display text-lg font-bold text-foreground">
              Start by creating your first budget envelope
            </h2>
            <p className="mt-1.5 max-w-[54ch] text-sm text-muted-foreground">
              Use the Create New Budget tile beside this card to set a category
              name and monthly limit. Once created, click any envelope to log
              and inspect its expenses.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default BudgetList;
