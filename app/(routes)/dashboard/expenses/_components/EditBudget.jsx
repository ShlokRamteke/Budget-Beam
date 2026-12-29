"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { PenBox } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "next-themes";

const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCurrency } from "@/components/currency-provider";

function EditBudget({ budgetInfo, refreshData }) {
  const [open, setOpen] = useState(false);
  const [emojiIcon, setEmojiIcon] = useState(budgetInfo?.icon || "📦");
  const [openEmojiPicker, setOpenEmojiPicker] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { resolvedTheme } = useTheme();
  const { currency } = useCurrency();

  useEffect(() => {
    if (budgetInfo) {
      setEmojiIcon(budgetInfo?.icon || "📦");
      setAmount(String(budgetInfo.amount || ""));
      setName(budgetInfo.name || "");
    }
  }, [budgetInfo]);

  const onUpdateBudget = async (e) => {
    e.preventDefault();
    if (!name.trim() || !amount || Number(amount) <= 0 || !budgetInfo?.id) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/budgets/${encodeURIComponent(budgetInfo.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          amount: Number(amount),
          icon: emojiIcon,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data?.error || "Could not update budget.");
        return;
      }

      setOpenEmojiPicker(false);
      setOpen(false);
      refreshData?.();
      toast.success("Budget envelope updated.");
    } catch {
      toast.error("Could not update budget.");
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
        <Button variant="outline" className="gap-2 font-semibold border-foreground/25 bg-surface">
          <PenBox className="h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md bg-surface border-border">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold">
            Update Budget Envelope
          </DialogTitle>
          <DialogDescription>
            Adjust the icon, title, or spending ceiling ({currency.code}).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onUpdateBudget} className="space-y-4 mt-2">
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
              htmlFor="edit-budget-name"
              className="block text-sm font-medium text-foreground mb-1.5"
            >
              Budget Name
            </label>
            <Input
              id="edit-budget-name"
              placeholder="e.g. Home Decor"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-budget-amount"
              className="block text-sm font-medium text-foreground mb-1.5"
            >
              Budget Amount ({currency.symbol} {currency.code})
            </label>
            <Input
              id="edit-budget-amount"
              type="number"
              min="1"
              step="any"
              value={amount}
              placeholder="e.g. 5000"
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
              {submitting ? "Updating..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EditBudget;
