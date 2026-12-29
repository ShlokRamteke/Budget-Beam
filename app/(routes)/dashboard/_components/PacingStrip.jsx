"use client";

import React, { useEffect, useMemo, useState } from "react";
import moment from "moment";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { useCurrency } from "@/components/currency-provider";
import {
  buildFallbackPacingNotes,
  computePacingMetrics,
} from "@/lib/pacing";
import { cn } from "@/lib/utils";

const SEVERITY_CONFIG = {
  alert: {
    icon: AlertTriangle,
    className: "border-stamp/35 bg-stamp/5 text-stamp",
    dotClass: "text-stamp",
  },
  warn: {
    icon: Clock,
    className: "border-primary/35 bg-primary/5 text-primary",
    dotClass: "text-primary",
  },
  info: {
    icon: CheckCircle2,
    className: "border-clearance/35 bg-clearance/5 text-clearance",
    dotClass: "text-clearance",
  },
};

function PacingStrip({ budgetList = [], isLoading = false }) {
  const { currency } = useCurrency();
  const [aiNotes, setAiNotes] = useState(null);

  const metrics = useMemo(() => computePacingMetrics(budgetList), [budgetList]);
  const fallbackNotes = useMemo(
    () => buildFallbackPacingNotes(metrics, currency.code),
    [metrics, currency.code]
  );

  // Key changes when actual budget totals shift so AI notes stay synced
  const budgetSignature = useMemo(
    () =>
      budgetList
        .map((b) => `${b.id}:${b.amount}:${b.totalSpend}`)
        .sort()
        .join("|"),
    [budgetList]
  );

  useEffect(() => {
    if (isLoading || !budgetList.length) {
      setAiNotes(null);
      return;
    }

    let cancelled = false;
    fetch("/api/ai/pacing-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currencyCode: currency.code,
        todayIso: moment().format("YYYY-MM-DD"),
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.notes?.length) {
          setAiNotes(data.notes);
        }
      })
      .catch(() => {
        // Fallback notes remain active silently
      });

    return () => {
      cancelled = true;
    };
  }, [isLoading, budgetList.length, budgetSignature, currency.code]);

  if (isLoading || budgetList.length === 0) return null;

  const notes = aiNotes?.length ? aiNotes : fallbackNotes;

  return (
    <section
      aria-label="Monthly pacing dispatch"
      className="rounded-md border border-border bg-surface px-4 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
    >
      <div className="flex flex-wrap items-center gap-2.5 text-sm text-foreground">
        {notes.slice(0, 2).map((note, idx) => {
          const cfg = SEVERITY_CONFIG[note.severity] || SEVERITY_CONFIG.info;
          const Icon = cfg.icon;
          return (
            <div
              key={`${note.budgetName}-${idx}`}
              className={cn(
                "inline-flex items-center gap-2 rounded-sm border px-2.5 py-1 text-xs leading-snug",
                cfg.className
              )}
            >
              <Icon className={cn("h-3.5 w-3.5 shrink-0", cfg.dotClass)} />
              <span className="text-foreground tabular-nums">{note.message}</span>
            </div>
          );
        })}
      </div>

      <div className="shrink-0 flex items-center gap-2 text-xs text-muted-foreground font-mono tabular-nums">
        <span>
          Day {metrics.daysElapsed}/{metrics.daysInMonth}
        </span>
        <span aria-hidden="true">·</span>
        <span>{metrics.monthProgressPct}% month elapsed</span>
      </div>
    </section>
  );
}

export default PacingStrip;
