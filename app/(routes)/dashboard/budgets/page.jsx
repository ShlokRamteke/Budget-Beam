import React from "react";
import BudgetList from "./_components/BudgetList";

function Budgets() {
  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="border-b border-border pb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          My Budgets
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create spending envelopes, monitor utilization, and drill into any
          category ledger.
        </p>
      </div>
      <BudgetList />
    </div>
  );
}

export default Budgets;
