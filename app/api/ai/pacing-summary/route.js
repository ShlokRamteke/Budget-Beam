import { NextResponse } from "next/server";
import { eq, getTableColumns, sql } from "drizzle-orm";
import moment from "moment";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, Expenses } from "@/Utils/schema";
import { generateStructuredJson, isAiConfigured } from "@/lib/aiClient";
import { checkRateLimit } from "@/lib/rateLimit";
import {
  buildFallbackPacingNotes,
  computePacingMetrics,
} from "@/lib/pacing";

const RequestSchema = z.object({
  currencyCode: z.string().trim().max(8).optional().default("INR"),
  todayIso: z.string().trim().max(20).optional(),
});

const PacingNotesSchema = z.object({
  notes: z
    .array(
      z.object({
        budgetName: z.string().trim().min(1),
        message: z.string().trim().min(1),
        severity: z.enum(["info", "warn", "alert"]),
      })
    )
    .max(3),
});

export async function POST(req) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  let currencyCode = "INR";
  let todayIso;
  try {
    const body = await req.json().catch(() => ({}));
    const parsed = RequestSchema.safeParse(body);
    if (parsed.success) {
      ({ currencyCode, todayIso } = parsed.data);
    }
  } catch {
    // Use defaults
  }

  try {
    const budgetRows = await serverDb
      .select({
        ...getTableColumns(Budgets),
        totalSpend: sql`coalesce(sum(${Expenses.amount}), 0)`.mapWith(Number),
      })
      .from(Budgets)
      .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(eq(Budgets.createdBy, email))
      .groupBy(Budgets.id);

    const today = moment(todayIso, "YYYY-MM-DD", true).isValid()
      ? moment(todayIso, "YYYY-MM-DD", true).toDate()
      : new Date();

    const metrics = computePacingMetrics(budgetRows, today);
    const fallbackNotes = buildFallbackPacingNotes(metrics, currencyCode);

    if (metrics.envelopes.length === 0) {
      return NextResponse.json({
        source: "deterministic",
        notes: [],
        metrics,
      });
    }

    if (!isAiConfigured()) {
      return NextResponse.json({
        source: "deterministic",
        notes: fallbackNotes,
        metrics,
      });
    }

    const rate = checkRateLimit(`pacing-summary:${email}`, { limit: 15, windowMs: 60_000 });
    if (!rate.allowed) {
      return NextResponse.json({
        source: "deterministic",
        notes: fallbackNotes,
        metrics,
      });
    }

    try {
      const result = await generateStructuredJson({
        contents: [
          `Currency: ${currencyCode}.`,
          `Pre-computed deterministic pacing metrics (do not recalculate numbers, quote them accurately): ${JSON.stringify(
            {
              daysElapsed: metrics.daysElapsed,
              daysInMonth: metrics.daysInMonth,
              monthProgressPct: metrics.monthProgressPct,
              totals: metrics.totals,
              attentionEnvelopes: metrics.attentionEnvelopes,
            }
          )}.`,
          "Write 1 to 2 crisp, calm ledger pacing notes (under 20 words each). Use severity 'alert' for over_limit, 'warn' for watch, and 'info' for on_track.",
        ].join("\n"),
        schema: PacingNotesSchema,
        systemInstruction:
          "You write concise factual personal-budget pacing notes strictly from pre-computed numbers. Never invent or recalculate totals.",
      });

      const notes = result.notes?.length ? result.notes : fallbackNotes;
      return NextResponse.json({ source: "ai", notes, metrics });
    } catch {
      return NextResponse.json({
        source: "deterministic",
        notes: fallbackNotes,
        metrics,
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Could not compute pacing summary." },
      { status: 500 }
    );
  }
}
