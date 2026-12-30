"use client";

import React, { useRef, useState } from "react";
import moment from "moment";
import { AlertCircle, ImagePlus, Loader2, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/components/currency-provider";
import CreateBudget from "../budgets/_components/CreateBudget";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const ACCEPTED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
];

const CONFIDENCE_STYLES = {
  high: "border-clearance/40 bg-clearance/10 text-clearance",
  medium: "border-primary/40 bg-primary/10 text-primary",
  low: "border-stamp/40 bg-stamp/10 text-stamp",
};

function QuickLogBar({ budgetList = [], defaultBudgetId = null, refreshData }) {
  const { currency } = useCurrency();
  const fileInputRef = useRef(null);

  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [budgets, setBudgets] = useState([]);
  const [draft, setDraft] = useState(null);
  const [rememberMerchant, setRememberMerchant] = useState(false);

  const envelopeOptions = budgets.length > 0 ? budgets : budgetList;

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const resetSlip = () => {
    setDraft(null);
    setRememberMerchant(false);
    setError("");
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const isPdfByExt = selected.name?.toLowerCase().endsWith(".pdf");
    if (!ACCEPTED_TYPES.includes(selected.type) && !isPdfByExt) {
      setError("Unsupported file type. Use PNG, JPEG, WebP, or PDF.");
      clearFile();
      return;
    }
    if (selected.size > MAX_FILE_BYTES) {
      setError("Receipt image or PDF must be 4 MB or smaller.");
      clearFile();
      return;
    }

    setError("");
    setFile(selected);
  };

  const handleParse = async (e) => {
    e.preventDefault();
    if (!text.trim() && !file) return;

    setParsing(true);
    setError("");
    setDraft(null);

    try {
      const todayIso = moment().format("YYYY-MM-DD");
      let res;

      if (file) {
        const formData = new FormData();
        if (text.trim()) formData.append("text", text.trim());
        formData.append("currencyCode", currency.code);
        formData.append("todayIso", todayIso);
        formData.append("file", file);
        res = await fetch("/api/ai/quick-log", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/ai/quick-log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: text.trim(),
            currencyCode: currency.code,
            todayIso,
          }),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not parse expense. Please try again.");
        return;
      }

      setBudgets(data.budgets || []);
      setDraft({
        name: data.draft.name,
        amount: String(data.draft.amount),
        createdAt: data.draft.createdAt,
        budgetId: defaultBudgetId
          ? String(defaultBudgetId)
          : data.draft.budgetId
          ? String(data.draft.budgetId)
          : "",
        confidence: data.draft.confidence,
        reason: data.draft.reason,
      });
      setRememberMerchant(false);
    } catch {
      setError("Network error while parsing slip. Please try again.");
    } finally {
      setParsing(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim() || !draft.amount || Number(draft.amount) <= 0 || !draft.budgetId) {
      setError("Fill in item, positive amount, and choose a budget envelope.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name.trim(),
          amount: Number(draft.amount),
          budgetId: Number(draft.budgetId),
          createdAt: draft.createdAt.trim(),
          rememberMerchant,
          merchantPattern: draft.name.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not save expense. Please try again.");
        return;
      }

      setText("");
      clearFile();
      resetSlip();
      refreshData?.();
      toast.success("Expense logged from slip.");
    } catch {
      setError("Network error while saving expense. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-label="Quick-log expense parser"
      className="rounded-md border border-border bg-surface p-4 space-y-4"
    >
      <form
        onSubmit={handleParse}
        className="flex flex-col sm:flex-row sm:items-center gap-2.5"
      >
        <div className="relative flex-1">
          <label htmlFor="quick-log-input" className="sr-only">
            Expense note
          </label>
          <Input
            id="quick-log-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Paid 420 for Swiggy lunch yesterday"
            disabled={parsing || saving}
            aria-invalid={Boolean(error && !draft) || undefined}
            aria-describedby={error && !draft ? "quick-log-error" : undefined}
            className="w-full"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf,.pdf"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Attach receipt image or PDF bill"
        />

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={parsing || saving}
            className="gap-1.5 shrink-0"
            aria-label="Attach receipt image or PDF"
          >
            <ImagePlus className="h-4 w-4" />
            <span className="sm:hidden lg:inline">Image / PDF</span>
          </Button>

          <Button
            type="submit"
            disabled={(!text.trim() && !file) || parsing || saving}
            className="gap-1.5 font-semibold shrink-0 flex-1 sm:flex-initial"
          >
            {parsing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Reading slip...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Parse
              </>
            )}
          </Button>
        </div>
      </form>

      {file && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-background px-2 py-1 font-mono text-foreground">
            {file.name}
            <button
              type="button"
              onClick={clearFile}
              disabled={parsing || saving}
              aria-label="Remove attached receipt"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
          <span className="tabular-nums">
            {(file.size / 1024).toFixed(0)} KB
          </span>
        </div>
      )}

      {error && (
        <div
          id="quick-log-error"
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-stamp/40 bg-stamp/10 px-3 py-2 text-xs text-stamp"
        >
          <span className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </span>
          {envelopeOptions.length === 0 && (
            <CreateBudget
              refreshData={refreshData}
              onCreated={(budget) => {
                setBudgets((prev) => [...prev, { id: budget.id, name: budget.name }]);
                setError("");
              }}
              trigger={
                <Button type="button" size="sm" variant="outline" className="h-7 gap-1 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  New envelope
                </Button>
              }
            />
          )}
        </div>
      )}

      {draft && (
        <form
          onSubmit={handleSave}
          className="rounded-md border border-dashed border-foreground/30 bg-background p-4 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="font-display text-sm font-bold text-foreground">
                Confirmation Slip
              </h3>
              <span
                className={cn(
                  "rounded-sm border px-1.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider",
                  CONFIDENCE_STYLES[draft.confidence] || CONFIDENCE_STYLES.low
                )}
              >
                {draft.confidence}
              </span>
            </div>
            {draft.reason && (
              <p className="text-xs text-muted-foreground">{draft.reason}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label
                htmlFor="slip-name"
                className="block text-xs font-medium text-muted-foreground mb-1"
              >
                Item
              </label>
              <Input
                id="slip-name"
                value={draft.name}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                disabled={saving}
                required
              />
            </div>

            <div>
              <label
                htmlFor="slip-amount"
                className="block text-xs font-medium text-muted-foreground mb-1"
              >
                Amount ({currency.symbol} {currency.code})
              </label>
              <Input
                id="slip-amount"
                type="number"
                min="0.01"
                step="any"
                value={draft.amount}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, amount: e.target.value }))
                }
                className="font-mono tabular-nums"
                disabled={saving}
                required
              />
            </div>

            <div>
              <label
                htmlFor="slip-date"
                className="block text-xs font-medium text-muted-foreground mb-1"
              >
                Date (DD/MM/YYYY)
              </label>
              <Input
                id="slip-date"
                value={draft.createdAt}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, createdAt: e.target.value }))
                }
                placeholder="DD/MM/YYYY"
                className="font-mono tabular-nums"
                disabled={saving}
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="slip-budget"
                  className="block text-xs font-medium text-muted-foreground"
                >
                  Budget Envelope
                </label>
                <CreateBudget
                  refreshData={refreshData}
                  onCreated={(budget) => {
                    const entry = { id: budget.id, name: budget.name };
                    setBudgets((prev) => {
                      const base = prev.length > 0 ? prev : budgetList;
                      return base.some((b) => b.id === budget.id) ? base : [...base, entry];
                    });
                    setDraft((prev) =>
                      prev ? { ...prev, budgetId: String(budget.id) } : prev
                    );
                  }}
                  trigger={
                    <button
                      type="button"
                      disabled={saving}
                      className="inline-flex min-h-6 items-center gap-0.5 rounded-sm px-1.5 text-xs font-semibold text-primary hover:underline disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Plus className="h-3 w-3" />
                      New
                    </button>
                  }
                />
              </div>
              <select
                id="slip-budget"
                value={draft.budgetId}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, budgetId: e.target.value }))
                }
                disabled={saving}
                required
                aria-invalid={Boolean(error && !draft.budgetId) || undefined}
                aria-describedby={error && !draft.budgetId ? "quick-log-error" : undefined}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select envelope...</option>
                {envelopeOptions.map((b) => (
                  <option key={b.id} value={String(b.id)}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMerchant}
                onChange={(e) => setRememberMerchant(e.target.checked)}
                disabled={saving}
                className="h-4 w-4 rounded-sm border-input"
              />
              Remember merchant for future imports
            </label>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetSlip}
                disabled={saving}
              >
                Discard
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={
                  saving ||
                  !draft.name.trim() ||
                  !draft.amount ||
                  Number(draft.amount) <= 0 ||
                  !draft.budgetId
                }
                className="font-semibold gap-1.5"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Expense"
                )}
              </Button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}

export default QuickLogBar;
