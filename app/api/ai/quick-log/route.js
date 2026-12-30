import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import moment from "moment";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, MerchantRules } from "@/Utils/schema";
import {
  generateStructuredJson,
  isAiConfigured,
  normalizeAiError,
} from "@/lib/aiClient";
import { normalizeDateToDDMMYYYY } from "@/lib/importParsers";
import { checkRateLimit } from "@/lib/rateLimit";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);

const QuickLogRequestSchema = z.object({
  text: z.string().trim().max(1000).optional().default(""),
  currencyCode: z.string().trim().max(8).optional().default("INR"),
  todayIso: z.string().trim().max(20).optional(),
});

const QuickLogDraftSchema = z.object({
  name: z.string().trim().min(1),
  amount: z.number().finite().positive(),
  createdAt: z.string().trim().min(1),
  budgetId: z.number().int().nullable(),
  confidence: z.enum(["high", "medium", "low"]),
  reason: z.string().trim(),
});

function normalizeDate(value, fallback) {
  return normalizeDateToDDMMYYYY(value, fallback);
}

function findMatchingRule(text, rules) {
  const haystack = String(text || "").toLowerCase();
  if (!haystack || !rules.length) return null;

  return rules
    .filter((r) => r.pattern && haystack.includes(r.pattern.toLowerCase()))
    .sort((a, b) => b.pattern.length - a.pattern.length)[0] ?? null;
}

export async function POST(req) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  const rate = checkRateLimit(`quick-log:${email}`, { limit: 20, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many quick-log requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let text = "";
  let currencyCode = "INR";
  let todayIso;
  let imagePart = null;

  try {
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const rawText = formData.get("text");
      const rawCurrency = formData.get("currencyCode");
      const rawToday = formData.get("todayIso");
      const file = formData.get("file");

      const parsedFields = QuickLogRequestSchema.safeParse({
        text: typeof rawText === "string" ? rawText : "",
        currencyCode: typeof rawCurrency === "string" ? rawCurrency : "INR",
        todayIso: typeof rawToday === "string" ? rawToday : undefined,
      });
      if (!parsedFields.success) {
        return NextResponse.json(
          { error: "Invalid quick-log request fields." },
          { status: 400 }
        );
      }

      ({ text, currencyCode, todayIso } = parsedFields.data);

      if (file && typeof file !== "string" && file.size > 0) {
        const isPdfByExt = file.name?.toLowerCase().endsWith(".pdf");
        const mimeType =
          file.type && ALLOWED_MIME_TYPES.has(file.type)
            ? file.type
            : isPdfByExt
            ? "application/pdf"
            : "";

        if (!mimeType) {
          return NextResponse.json(
            { error: "Unsupported file type. Use PNG, JPEG, WebP, or PDF." },
            { status: 400 }
          );
        }
        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: "Receipt image or PDF must be 4 MB or smaller." },
            { status: 413 }
          );
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        imagePart = {
          inlineData: {
            mimeType,
            data: buffer.toString("base64"),
          },
        };
      }
    } else {
      const body = await req.json();
      const parsedBody = QuickLogRequestSchema.safeParse(body);
      if (!parsedBody.success) {
        return NextResponse.json(
          { error: "Invalid quick-log request payload." },
          { status: 400 }
        );
      }
      ({ text, currencyCode, todayIso } = parsedBody.data);
    }
  } catch {
    return NextResponse.json(
      { error: "Could not read request body." },
      { status: 400 }
    );
  }

  if (!text && !imagePart) {
    return NextResponse.json(
      { error: "Enter an expense note or attach a receipt image or PDF." },
      { status: 400 }
    );
  }

  if (!isAiConfigured()) {
    return NextResponse.json(
      { error: "AI features are not configured yet (missing GEMINI_API_KEY)." },
      { status: 503 }
    );
  }

  try {
    const [budgets, rules] = await Promise.all([
      serverDb
        .select({ id: Budgets.id, name: Budgets.name })
        .from(Budgets)
        .where(eq(Budgets.createdBy, email)),
      serverDb
        .select({ pattern: MerchantRules.pattern, budgetId: MerchantRules.budgetId })
        .from(MerchantRules)
        .where(eq(MerchantRules.createdBy, email)),
    ]);

    if (budgets.length === 0) {
      return NextResponse.json(
        { error: "Create at least one budget envelope first." },
        { status: 400 }
      );
    }

    const validBudgetIds = new Set(budgets.map((b) => b.id));
    const today = moment(todayIso, "YYYY-MM-DD", true).isValid()
      ? moment(todayIso, "YYYY-MM-DD", true)
      : moment();
    const todayFormatted = today.format("DD/MM/YYYY");

    const matchedRule = findMatchingRule(text, rules);
    const ruleHint =
      matchedRule && validBudgetIds.has(matchedRule.budgetId)
        ? `Learned merchant rule match: "${matchedRule.pattern}" -> budgetId ${matchedRule.budgetId}.`
        : "No learned merchant rule matched the note.";

    const prompt = [
      `Today is ${todayFormatted} (DD/MM/YYYY). Default currency is ${currencyCode}.`,
      `Available budget envelopes (pick one id or null if unsure): ${JSON.stringify(budgets)}.`,
      ruleHint,
      text ? `User note: ${text}` : "Extract the expense from the attached receipt, payment screenshot, or PDF bill.",
      "Return one expense JSON object: concise item/product name (3-8 words from line items — for e-commerce/tax invoices like Amazon or Flipkart, NEVER use generic seller legal names like 'Cocoblu Retail Limited', 'Clicktech Retail', or 'Appario'; only use the merchant name when no item is listed, such as a plain UPI screenshot), positive numeric final total amount, createdAt in DD/MM/YYYY (resolve relative dates like yesterday against today), matching budgetId or null, confidence (high|medium|low), and a short one-sentence reason.",
    ].join("\n");

    const contents = imagePart ? [imagePart, prompt] : prompt;

    const rawDraft = await generateStructuredJson({
      contents,
      schema: QuickLogDraftSchema,
      systemInstruction:
        "You extract structured personal expense entries from short notes, receipt/UPI screenshots, or PDF bills. Always prefer the actual purchased product/item name over generic marketplace seller names. Never invent budgetIds outside the provided list.",
    });

    const draft = {
      ...rawDraft,
      createdAt: normalizeDate(rawDraft.createdAt, todayFormatted),
      budgetId:
        rawDraft.budgetId !== null && validBudgetIds.has(rawDraft.budgetId)
          ? rawDraft.budgetId
          : null,
    };

    return NextResponse.json({ draft, budgets });
  } catch (err) {
    const { message, status } = normalizeAiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
