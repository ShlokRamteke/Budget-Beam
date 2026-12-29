"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { toast } from "sonner";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });
import { Plus } from "lucide-react";
import { useCurrency } from "@/components/currency-provider";

function CreateBudget({ refreshData, onCreated, trigger }) {
  const [open, setOpen] = useState(false);
  const [emojiIcon, setEmojiIcon] = useState("📦");
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { resolvedTheme } = useTheme();
  const { currency } = useCurrency();

  const onCreateBudget = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!name.trim() || !amount || Number(amount) <= 0) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          amount: Number(amount),
          icon: emojiIcon,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.budget) {
        toast.error(data?.error || "Could not create budget. Please try again.");
        return;
      }

      setName("");
      setAmount("");
      setEmojiIcon("📦");
      setOpenEmojiPicker(false);
      setOpen(false);
      onCreated?.(data.budget);
      refreshData?.();
      toast.success(`Created "${data.budget.name}" envelope.`);
    } catch {
      toast.error("Could not create budget. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setOpenEmojiPicker(false);
      }}
    >
      <DialogTrigger asChild>
        {trigger || (
          <button
            type="button"
            className="flex min-h-[156px] w-full flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-foreground/30 bg-surface p-6 text-center transition-colors hover:border-primary hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-sm border border-primary/30 bg-accent text-primary">
              <Plus className="h-5 w-5" />
            </span>
            <span className="font-display text-base font-bold text-foreground">
              Create New Budget
            </span>
            <span className="text-xs text-muted-foreground">
              Set an icon, category name &amp; spending cap
            </span>
          </button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md bg-surface border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold">
            Create Budget Envelope
          </DialogTitle>
          <DialogDescription>
            Define a category limit in {currency.code} ({currency.symbol}) to
            anchor future expenses.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onCreateBudget} className="space-y-4 mt-2">
          <div className="relative">
            <span className="block text-sm font-medium text-foreground mb-1.5">
              Envelope Icon
            </span>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenEmojiPicker((prev) => !prev)}
              aria-label="Choose budget emoji icon"
              className="h-11 px-4 text-xl border-input bg-background"
            >
              {emojiIcon}
            </Button>
            {openEmojiPicker && (
              <div className="absolute left-0 top-full z-50 mt-2 shadow-xl">
                <EmojiPicker
                  theme={resolvedTheme === "dark" ? "dark" : "light"}
                  open={openEmojiPicker}
                  onEmojiClick={(e) => {
                    setEmojiIcon(e.emoji);
                    setOpenEmojiPicker(false);
                  }}
                />
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="create-budget-name"
              className="block text-sm font-medium text-foreground mb-1.5"
            >
              Budget Name
            </label>
            <Input
              id="create-budget-name"
              value={name}
              placeholder="e.g. Groceries & Pantry"
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="create-budget-amount"
              className="block text-sm font-medium text-foreground mb-1.5"
            >
              Budget Amount ({currency.symbol} {currency.code})
            </label>
            <Input
              id="create-budget-amount"
              type="number"
              min="1"
              step="any"
              value={amount}
              placeholder={`e.g. ${currency.code === "INR" ? "5000" : "350"}`}
              onChange={(e) => setAmount(e.target.value)}
              className="font-mono tabular-nums"
              required
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="submit"
              disabled={!name.trim() || !amount || Number(amount) <= 0 || submitting}
              className="w-full font-semibold"
            >
              {submitting ? "Creating..." : "Create Budget"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateBudget;
