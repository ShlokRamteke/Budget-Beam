import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import moment from "moment";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets } from "@/Utils/schema";
import {
  generateStructuredJson,
  isAiConfigured,
  normalizeAiError,
} from "@/lib/aiClient";
import { checkRateLimit } from "@/lib/rateLimit";

const RequestSchema = z.object({
  query: z.string().trim().min(1).max(300),
  currencyCode: z.string().trim().max(8).optional().default("INR"),
  todayIso: z.string().trim().max(20).optional(),
});

const QueryFilterSchema = z.object({
  budgetIds: z.array(z.number().int()).optional(),
  minAmount: z.number().nonnegative().nullable().optional(),
  maxAmount: z.number().nonnegative().nullable().optional(),
  dateFrom: z.string().nullable().optional(),
  dateTo: z.string().nullable().optional(),
  textQuery: z.string().nullable().optional(),
  summaryLabel: z.string().trim().min(1),
});

function sanitizeIsoDate(val) {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return moment(trimmed, "YYYY-MM-DD", true).isValid() ? trimmed : null;
}

export async function POST(req) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  const rate = checkRateLimit(`query-filter:${email}`, { limit: 20, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many smart filter requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a search query to filter expenses." },
      { status: 400 }
    );
  }

  if (!isAiConfigured()) {
    return NextResponse.json(
      {
        error:
          "Smart filter is not configured yet (missing GEMINI_API_KEY). Use keyword search instead.",
      },
      { status: 503 }
    );
  }

  const { query, currencyCode, todayIso } = parsed.data;
  const today = moment(todayIso, "YYYY-MM-DD", true).isValid()
    ? moment(todayIso, "YYYY-MM-DD", true)
    : moment();

  try {
    const budgets = await serverDb
      .select({ id: Budgets.id, name: Budgets.name })
      .from(Budgets)
      .where(eq(Budgets.createdBy, email));

    const validBudgetIds = new Set(budgets.map((b) => b.id));

    const rawFilter = await generateStructuredJson({
      contents: [
        `Today is ${today.format("YYYY-MM-DD")}. Default currency is ${currencyCode}.`,
        `Available budget envelopes: ${JSON.stringify(budgets)}.`,
        `User search query: "${query}".`,
        "Translate the query into structured filter fields: budgetIds (subset of provided envelope ids, or empty array), minAmount (number or null), maxAmount (number or null), dateFrom (YYYY-MM-DD or null), dateTo (YYYY-MM-DD or null), textQuery (short merchant/item keyword or null), and summaryLabel (short readable label like 'Food over ₹500 this month').",
      ].join("\n"),
      schema: QueryFilterSchema,
      systemInstruction:
        "You translate natural-language expense searches into validated JSON filter predicates. Never emit SQL and never invent budgetIds.",
    });

    const filter = {
      budgetIds: (rawFilter.budgetIds || []).filter((id) =>
        validBudgetIds.has(id)
      ),
      minAmount:
        rawFilter.minAmount !== null && rawFilter.minAmount !== undefined
          ? Number(rawFilter.minAmount)
          : null,
      maxAmount:
        rawFilter.maxAmount !== null && rawFilter.maxAmount !== undefined
          ? Number(rawFilter.maxAmount)
          : null,
      dateFrom: sanitizeIsoDate(rawFilter.dateFrom),
      dateTo: sanitizeIsoDate(rawFilter.dateTo),
      textQuery: rawFilter.textQuery?.trim() || null,
      summaryLabel: rawFilter.summaryLabel,
    };

    return NextResponse.json({ filter, budgets });
  } catch (err) {
    const { message, status } = normalizeAiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
