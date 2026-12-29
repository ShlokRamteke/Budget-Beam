"use client";

import React, { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import moment from "moment";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/components/currency-provider";

function AddExpense({ budgetId, refreshData }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const { currency } = useCurrency();

  const addNewExpense = async (e) => {
    e.preventDefault();
    if (!name.trim() || !amount || Number(amount) <= 0) return;

    setLoading(true);
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          amount: Number(amount),
          budgetId: Number(budgetId),
          createdAt: moment().format("DD/MM/YYYY"),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error || "Could not log expense. Please try again.");
        return;
      }

      setAmount("");
      setName("");
      refreshData?.();
      toast.success("New expense logged.");
    } catch {
      toast.error("Could not log expense. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={addNewExpense}
      className="rounded-md border border-border bg-surface p-5 space-y-4"
    >
      <div>
        <h2 className="font-display text-lg font-bold text-foreground">
          Log Expense
        </h2>
        <p className="text-xs text-muted-foreground">
          Record a debit against this budget envelope ({currency.code}).
        </p>
      </div>

      <div>
        <label
          htmlFor="add-expense-name"
          className="block text-sm font-medium text-foreground mb-1.5"
        >
          Expense Name
        </label>
        <Input
          id="add-expense-name"
          placeholder="e.g. Weekly groceries"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div>
        <label
          htmlFor="add-expense-amount"
          className="block text-sm font-medium text-foreground mb-1.5"
        >
          Amount ({currency.symbol} {currency.code})
        </label>
        <Input
          id="add-expense-amount"
          type="number"
          min="0.01"
          step="any"
          placeholder={`e.g. ${currency.code === "INR" ? "1000" : "45"}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="font-mono tabular-nums"
          required
        />
      </div>

      <Button
        type="submit"
        disabled={!name.trim() || !amount || Number(amount) <= 0 || loading}
        className="w-full gap-1.5 font-semibold"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" />
            Add Expense
          </>
        )}
      </Button>
    </form>
  );
}

export default AddExpense;
