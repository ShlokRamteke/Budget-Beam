"use client";

import React, { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  FileSpreadsheet,
  Images,
  Loader2,
  Plus,
  Sparkles,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrency } from "@/components/currency-provider";
import CreateBudget from "../../../budgets/_components/CreateBudget";
import { parseCsvText, parseRawLines } from "@/lib/importParsers";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const MAX_RECEIPT_FILES = 5;
const ALLOWED_RECEIPT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);

const TABS = [
  { id: "file", label: "Bank CSV / Statement PDF", icon: FileSpreadsheet },
  { id: "images", label: "Receipts / PDFs", icon: Images },
  { id: "paste", label: "Paste Lines", icon: ClipboardPaste },
];

const BADGE_STYLES = {
  duplicate: "border-stamp/40 bg-stamp/10 text-stamp",
  rule: "border-clearance/40 bg-clearance/10 text-clearance",
  ai: "border-primary/40 bg-primary/10 text-primary",
  unmatched: "border-foreground/25 bg-muted text-muted-foreground",
};

const BADGE_LABELS = {
  duplicate: "DUPLICATE",
  rule: "RULE MATCH",
  ai: "AI MATCH",
  unmatched: "NEEDS ENVELOPE",
};

function BulkImportWorkbench() {
  const router = useRouter();
  const { currency } = useCurrency();
  const fileRef = useRef(null);
  const imagesRef = useRef(null);

  const [tab, setTab] = useState("file");
  const [pasteText, setPasteText] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [parsing, setParsing] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [error, setError] = useState("");

  const [budgets, setBudgets] = useState([]);
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [bulkBudgetId, setBulkBudgetId] = useState("");

  const applyServerResult = (data) => {
    setBudgets(data.budgets || []);
    setSummary(data.summary || null);
    setRows(
      (data.rows || []).map((r) => ({
        ...r,
        selected: !r.isDuplicate,
        budgetId: r.budgetId ? String(r.budgetId) : "",
        rememberRule: false,
      }))
    );
    setBulkBudgetId("");
  };

  const handleAnalyze = async () => {
    setError("");
    setParsing(true);
    try {
      let res;

      if (tab === "file") {
        if (!selectedFile) {
          setError("Choose a CSV or digital PDF statement first.");
          return;
        }
        const isPdf =
          selectedFile.type === "application/pdf" ||
          selectedFile.name.toLowerCase().endsWith(".pdf");

        if (isPdf) {
          if (selectedFile.size > MAX_FILE_BYTES) {
            setError("PDF file must be 4 MB or smaller.");
            return;
          }
          const formData = new FormData();
          formData.append("file", selectedFile);
          res = await fetch("/api/ai/bulk-parse", { method: "POST", body: formData });
        } else {
          const text = await selectedFile.text();
          const parsed = parseCsvText(text);
          if (parsed.rows.length === 0) {
            setError(
              "No debit expense rows found in that CSV. Check that it has Date, Description, and Debit/Amount columns."
            );
            return;
          }
          res = await fetch("/api/ai/bulk-parse", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              rows: parsed.rows.slice(0, 500),
              skippedCount: parsed.skippedCount,
            }),
          });
        }
      } else if (tab === "images") {
        if (selectedImages.length === 0) {
          setError("Attach 1 to 5 receipt images or PDF bills first.");
          return;
        }
        const formData = new FormData();
        selectedImages.forEach((img) => formData.append("files", img));
        res = await fetch("/api/ai/bulk-parse", { method: "POST", body: formData });
      } else {
        const parsed = parseRawLines(pasteText);
        if (parsed.rows.length === 0) {
          setError(
            "No debit expense lines detected. Include a merchant description and amount on each line."
          );
          return;
        }
        res = await fetch("/api/ai/bulk-parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rows: parsed.rows.slice(0, 500),
            skippedCount: parsed.skippedCount,
          }),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not analyze import. Please try again.");
        return;
      }

      applyServerResult(data);
    } catch {
      setError("Network error while analyzing import. Please try again.");
    } finally {
      setParsing(false);
    }
  };

  const updateRow = (rowId, patch) => {
    setRows((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)));
  };

  const selectAllNew = () => {
    setRows((prev) => prev.map((r) => ({ ...r, selected: !r.isDuplicate })));
  };

  const skipDuplicates = () => {
    setRows((prev) =>
      prev.map((r) => (r.isDuplicate ? { ...r, selected: false } : r))
    );
  };

  const assignSelectedToEnvelope = () => {
    if (!bulkBudgetId) return;
    setRows((prev) =>
      prev.map((r) =>
        r.selected ? { ...r, budgetId: bulkBudgetId } : r
      )
    );
  };

  const selectedRows = useMemo(() => rows.filter((r) => r.selected), [rows]);
  const invalidSelectedCount = useMemo(
    () =>
      selectedRows.filter(
        (r) => !r.name.trim() || !r.budgetId || !Number.isFinite(Number(r.amount)) || Number(r.amount) <= 0
      ).length,
    [selectedRows]
  );

  const handleCommit = async () => {
    if (selectedRows.length === 0) return;
    if (invalidSelectedCount > 0) {
      setError(
        `${invalidSelectedCount} selected row(s) are missing a valid name, amount, or budget envelope.`
      );
      return;
    }

    setCommitting(true);
    setError("");
    try {
      const res = await fetch("/api/expenses/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: selectedRows.map((r) => ({
            name: r.name.trim(),
            amount: Number(r.amount),
            createdAt: r.createdAt.trim(),
            budgetId: Number(r.budgetId),
            fingerprint: r.fingerprint,
            rememberRule: Boolean(r.rememberRule),
            merchantPattern: r.merchantKey || r.name.trim(),
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not commit expenses. Please try again.");
        return;
      }

      toast.success(`Imported ${data.insertedCount} expense(s).`);
      router.push("/dashboard/expenses");
      router.refresh();
    } catch {
      setError("Network error while committing batch. Please try again.");
    } finally {
      setCommitting(false);
    }
  };

  const resetWorkbench = () => {
    setRows([]);
    setSummary(null);
    setError("");
    setSelectedFile(null);
    setSelectedImages([]);
    if (fileRef.current) fileRef.current.value = "";
    if (imagesRef.current) imagesRef.current.value = "";
  };

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > MAX_RECEIPT_FILES) {
      setError(`Select at most ${MAX_RECEIPT_FILES} receipt files per batch.`);
      return;
    }
    const invalid = files.find((f) => {
      const isPdfByExt = f.name?.toLowerCase().endsWith(".pdf");
      const validType = ALLOWED_RECEIPT_TYPES.has(f.type) || isPdfByExt;
      return !validType || f.size > MAX_FILE_BYTES;
    });
    if (invalid) {
      setError(`${invalid.name} must be a PNG, JPEG, WebP, or PDF under 4 MB.`);
      return;
    }
    setError("");
    setSelectedImages(files);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-border bg-surface p-5 space-y-4">
        <div role="tablist" aria-label="Import source" className="flex flex-wrap gap-2 border-b border-border pb-3">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(id);
                  setError("");
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-primary/40 bg-accent text-primary font-semibold"
                    : "border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        {tab === "file" && (
          <div className="space-y-3">
            <label
              htmlFor="bulk-file-input"
              className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-foreground/25 bg-background px-6 py-8 text-center cursor-pointer hover:border-primary transition-colors"
            >
              <Upload className="h-6 w-6 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {selectedFile ? selectedFile.name : "Choose a bank/UPI CSV or digital PDF statement"}
              </span>
              <span className="text-xs text-muted-foreground">
                CSV parsed locally (up to 500 rows) · Digital PDF up to 4 MB · Credit/inflow rows skipped automatically
              </span>
              <input
                ref={fileRef}
                id="bulk-file-input"
                type="file"
                accept=".csv,.pdf,text/csv,application/pdf"
                className="sr-only"
                onChange={(e) => {
                  setSelectedFile(e.target.files?.[0] || null);
                  setError("");
                }}
              />
            </label>
          </div>
        )}

        {tab === "images" && (
          <div className="space-y-3">
            <label
              htmlFor="bulk-images-input"
              className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-foreground/25 bg-background px-6 py-8 text-center cursor-pointer hover:border-primary transition-colors"
            >
              <Images className="h-6 w-6 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {selectedImages.length > 0
                  ? `${selectedImages.length} receipt / PDF file(s) selected`
                  : "Upload up to 5 receipt images or PDF bills"}
              </span>
              <span className="text-xs text-muted-foreground">
                PNG, JPEG, WebP, or PDF (1 expense per file) · Max 4 MB each
              </span>
              <input
                ref={imagesRef}
                id="bulk-images-input"
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,application/pdf,.pdf"
                className="sr-only"
                onChange={handleImagesChange}
              />
            </label>
            {selectedImages.length > 0 && (
              <ul className="flex flex-wrap gap-2 text-xs font-mono text-muted-foreground">
                {selectedImages.map((img) => (
                  <li
                    key={`${img.name}-${img.size}`}
                    className="rounded-sm border border-border bg-background px-2 py-1 text-foreground"
                  >
                    {img.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "paste" && (
          <div className="space-y-2">
            <label htmlFor="bulk-paste-input" className="text-sm font-medium text-foreground">
              Paste SMS alerts, WhatsApp notes, or ledger lines (one per line)
            </label>
            <textarea
              id="bulk-paste-input"
              rows={6}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={"25/12/2026 Swiggy lunch 420\n24/12/2026 Uber airport cab ₹850\nPaid 1200 for BESCOM electricity bill"}
              className="w-full rounded-md border border-input bg-background p-3 font-mono text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-stamp/40 bg-stamp/10 px-3 py-2 text-xs text-stamp"
          >
            <span className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </span>
            {error.toLowerCase().includes("envelope first") && (
              <CreateBudget
                onCreated={(budget) => {
                  setBudgets((prev) =>
                    prev.some((b) => b.id === budget.id)
                      ? prev
                      : [...prev, { id: budget.id, name: budget.name }]
                  );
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

        <div className="flex flex-wrap items-center justify-end gap-2">
          {rows.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={resetWorkbench}
              disabled={parsing || committing}
            >
              Start over
            </Button>
          )}
          <Button
            type="button"
            onClick={handleAnalyze}
            disabled={parsing || committing}
            className="gap-1.5 font-semibold"
          >
            {parsing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing batch...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Stage Expenses
              </>
            )}
          </Button>
        </div>
      </section>

      {summary && (
        <section className="rounded-md border border-border bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-foreground">
                Staging Review Ledger
              </h2>
              <p className="text-xs text-muted-foreground font-mono tabular-nums">
                Found {summary.total} rows · {summary.duplicates} duplicates flagged ·{" "}
                {summary.matchedByRules} matched by saved rules ·{" "}
                {summary.classifiedByAi} classified by AI
                {summary.skippedCount > 0 ? ` · ${summary.skippedCount} credits/blank skipped` : ""}
              </p>
              <p className="text-xs text-muted-foreground">
                Toggle <span className="font-semibold text-foreground">Rule</span> on any row to remember its merchant for future imports.
              </p>
              {!summary.aiConfigured && summary.unmatched > 0 && (
                <p className="text-xs text-stamp">
                  GEMINI_API_KEY is not configured — assign unmatched rows manually below.
                </p>
              )}
              {summary.aiError && (
                <p className="text-xs text-stamp">
                  {summary.aiError} Your parsed rows are still staged below for manual assignment.
                </p>
              )}
              {summary.cappedMerchants > 0 && (
                <p className="text-xs text-stamp tabular-nums">
                  {summary.cappedMerchants} unique merchant{summary.cappedMerchants === 1 ? "" : "s"} exceeded the per-batch AI limit (175) — assign those rows manually or split the upload into smaller batches.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" variant="outline" onClick={selectAllNew}>
                Select all new
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={skipDuplicates}>
                Skip duplicates
              </Button>
              <CreateBudget
                onCreated={(budget) => {
                  setBudgets((prev) =>
                    prev.some((b) => b.id === budget.id)
                      ? prev
                      : [...prev, { id: budget.id, name: budget.name }]
                  );
                  setBulkBudgetId(String(budget.id));
                }}
                trigger={
                  <Button type="button" size="sm" variant="outline" className="gap-1">
                    <Plus className="h-3.5 w-3.5" />
                    New envelope
                  </Button>
                }
              />
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Assign selected rows to envelope"
                  value={bulkBudgetId}
                  onChange={(e) => setBulkBudgetId(e.target.value)}
                  className="h-9 rounded-md border border-input bg-background px-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Bulk envelope...</option>
                  {budgets.map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={!bulkBudgetId || selectedRows.length === 0}
                  onClick={assignSelectedToEnvelope}
                >
                  Assign
                </Button>
              </div>
            </div>
          </div>

          <div className="ledger-table-wrapper">
            <table className="ledger-table w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 pr-2 w-10">Use</th>
                  <th className="py-2 px-2">Item / Merchant</th>
                  <th className="py-2 px-2 w-32">Amount ({currency.symbol})</th>
                  <th className="py-2 px-2 w-32">Date</th>
                  <th className="py-2 px-2 w-44">Envelope</th>
                  <th className="py-2 px-2 w-16 text-center">Rule</th>
                  <th className="py-2 pl-2 w-32">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((row) => {
                  const statusKey = row.isDuplicate
                    ? "duplicate"
                    : row.matchSource === "rule"
                    ? "rule"
                    : row.budgetId && row.matchSource === "ai"
                    ? "ai"
                    : "unmatched";

                  return (
                    <tr
                      key={row.rowId}
                      className={cn(
                        "align-middle transition-colors",
                        !row.selected && "opacity-60"
                      )}
                    >
                      <td className="py-2.5 pr-2" data-label="Include">
                        <label className="inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-sm hover:bg-secondary/60">
                          <input
                            type="checkbox"
                            checked={row.selected}
                            onChange={(e) =>
                              updateRow(row.rowId, { selected: e.target.checked })
                            }
                            aria-label={`Include ${row.name}`}
                            className="h-4 w-4 rounded-sm border-input"
                          />
                        </label>
                      </td>
                      <td className="py-2.5 px-2" data-label="Item">
                        <div className="space-y-1 min-w-0 w-full">
                          <Input
                            value={row.name}
                            onChange={(e) =>
                              updateRow(row.rowId, { name: e.target.value })
                            }
                            aria-label={`Item name for ${row.rowId}`}
                            className="h-9 text-sm"
                          />
                          {row.merchant && row.merchant.toLowerCase() !== row.name.toLowerCase() && (
                            <p className="text-xs text-muted-foreground truncate">
                              {row.merchant}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-2" data-label="Amount">
                        <Input
                          type="number"
                          min="0.01"
                          step="any"
                          value={row.amount}
                          onChange={(e) =>
                            updateRow(row.rowId, { amount: e.target.value })
                          }
                          aria-label={`Amount for ${row.name}`}
                          className="h-9 font-mono tabular-nums text-sm"
                        />
                      </td>
                      <td className="py-2.5 px-2" data-label="Date">
                        <Input
                          value={row.createdAt}
                          onChange={(e) =>
                            updateRow(row.rowId, { createdAt: e.target.value })
                          }
                          aria-label={`Date for ${row.name}`}
                          className="h-9 font-mono tabular-nums text-sm"
                        />
                      </td>
                      <td className="py-2.5 px-2" data-label="Envelope">
                        <select
                          value={row.budgetId}
                          onChange={(e) =>
                            updateRow(row.rowId, { budgetId: e.target.value })
                          }
                          aria-label={`Envelope for ${row.name}`}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-2 text-base sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="">Select...</option>
                          {budgets.map((b) => (
                            <option key={b.id} value={String(b.id)}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-2 text-center" data-label="Save rule">
                        <label className="inline-flex min-h-8 min-w-8 cursor-pointer items-center justify-center rounded-sm hover:bg-secondary/60">
                          <input
                            type="checkbox"
                            checked={row.rememberRule}
                            onChange={(e) =>
                              updateRow(row.rowId, {
                                rememberRule: e.target.checked,
                              })
                            }
                            disabled={!row.budgetId}
                            title="Save merchant rule for future imports"
                            aria-label={`Save merchant rule for ${row.name}`}
                            className="h-4 w-4 rounded-sm border-input"
                          />
                        </label>
                      </td>
                      <td className="py-2.5 pl-2" data-label="Status">
                        <span
                          className={cn(
                            "inline-block rounded-sm border px-1.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider whitespace-nowrap",
                            BADGE_STYLES[statusKey]
                          )}
                        >
                          {BADGE_LABELS[statusKey]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-xs text-muted-foreground">
              {selectedRows.length} selected
              {invalidSelectedCount > 0 ? (
                <span className="text-stamp font-medium">
                  {" "}
                  · {invalidSelectedCount} need envelope/details
                </span>
              ) : null}
            </p>
            <Button
              type="button"
              onClick={handleCommit}
              disabled={selectedRows.length === 0 || committing}
              className="gap-1.5 font-semibold"
            >
              {committing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Committing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Commit {selectedRows.length} expense{selectedRows.length === 1 ? "" : "s"}
                </>
              )}
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

export default BulkImportWorkbench;
