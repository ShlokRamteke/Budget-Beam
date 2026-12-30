import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import moment from "moment";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, Expenses, MerchantRules } from "@/Utils/schema";
import {
  generateStructuredJson,
  isAiConfigured,
  normalizeAiError,
} from "@/lib/aiClient";
import { checkRateLimit } from "@/lib/rateLimit";
import { computeExpenseFingerprint } from "@/lib/fingerprint";
import {
  extractCandidatesFromPdfBuffer,
  normalizeDateToDDMMYYYY,
  normalizeMerchantKey,
} from "@/lib/importParsers";

const MAX_ROWS = 500;
const CHUNK_SIZE = 35;
const MAX_AI_CHUNKS = 5;
const MAX_PDF_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_RECEIPT_IMAGES = 5;
const ALLOWED_RECEIPT_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);

const CandidateRowSchema = z.object({
  rawText: z.string().trim().max(300).optional().default(""),
  name: z.string().trim().min(1).max(200),
  amount: z.coerce.number().finite().positive(),
  createdAt: z.string().trim().min(1).max(30),
});

const BulkJsonSchema = z.object({
  rows: z.array(CandidateRowSchema).min(1).max(MAX_ROWS),
  skippedCount: z.number().int().min(0).optional().default(0),
});

const MerchantBatchResponseSchema = z.object({
  items: z.array(
    z.object({
      merchantKey: z.string().trim().min(1),
      cleanName: z.string().trim().min(1),
      budgetId: z.number().int().nullable(),
      confidence: z.enum(["high", "medium", "low"]),
    })
  ),
});

const ReceiptExtractionSchema = z.object({
  itemName: z.string().trim().min(1),
  merchant: z.string().trim().nullable().optional(),
  amount: z.number().finite().positive(),
  createdAt: z.string().trim().min(1),
});

function matchMerchantRule(name, rules) {
  const haystack = String(name || "").toLowerCase();
  if (!haystack || !rules.length) return null;
  return (
    rules
      .filter((r) => r.pattern && haystack.includes(r.pattern.toLowerCase()))
      .sort((a, b) => b.pattern.length - a.pattern.length)[0] ?? null
  );
}

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export async function POST(req) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  const rate = checkRateLimit(`bulk-parse:${email}`, { limit: 6, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many bulk import requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const fallbackDate = moment().format("DD/MM/YYYY");
  let candidates = [];
  let skippedCount = 0;
  let aiCalls = 0;

  try {
    const [budgets, existingExpenses, rules] = await Promise.all([
      serverDb
        .select({ id: Budgets.id, name: Budgets.name })
        .from(Budgets)
        .where(eq(Budgets.createdBy, email)),
      serverDb
        .select({ fingerprint: Expenses.fingerprint })
        .from(Expenses)
        .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
        .where(eq(Budgets.createdBy, email)),
      serverDb
        .select({
          pattern: MerchantRules.pattern,
          budgetId: MerchantRules.budgetId,
        })
        .from(MerchantRules)
        .where(eq(MerchantRules.createdBy, email)),
    ]);

    if (budgets.length === 0) {
      return NextResponse.json(
        { error: "Create at least one budget envelope first." },
        { status: 400 }
      );
    }

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const singleFile = formData.get("file");
      const multiFiles = formData
        .getAll("files")
        .filter((f) => f && typeof f !== "string" && f.size > 0);

      if (singleFile && typeof singleFile !== "string" && singleFile.size > 0) {
        if (
          singleFile.type !== "application/pdf" &&
          !singleFile.name?.toLowerCase().endsWith(".pdf")
        ) {
          return NextResponse.json(
            { error: "Upload a digital PDF bank statement." },
            { status: 400 }
          );
        }
        if (singleFile.size > MAX_PDF_BYTES) {
          return NextResponse.json(
            { error: "PDF file must be 4 MB or smaller." },
            { status: 413 }
          );
        }
        const buffer = Buffer.from(await singleFile.arrayBuffer());
        const pdfResult = await extractCandidatesFromPdfBuffer(buffer, fallbackDate);

        if (pdfResult.isScanned) {
          return NextResponse.json(
            {
              error:
                "This PDF appears to be scanned/image-only. Switch to the Receipts / PDFs tab to parse it directly with AI.",
            },
            { status: 422 }
          );
        }
        if (pdfResult.rows.length === 0) {
          return NextResponse.json(
            {
              error:
                "No debit transaction lines were detected in this PDF. Try pasting lines or uploading a CSV.",
            },
            { status: 422 }
          );
        }
        candidates = pdfResult.rows.slice(0, MAX_ROWS);
        skippedCount = pdfResult.skippedCount;
      } else if (multiFiles.length > 0) {
        if (multiFiles.length > MAX_RECEIPT_IMAGES) {
          return NextResponse.json(
            { error: `Upload at most ${MAX_RECEIPT_IMAGES} receipt files per batch.` },
            { status: 400 }
          );
        }
        if (!isAiConfigured()) {
          return NextResponse.json(
            { error: "AI features are not configured yet (missing GEMINI_API_KEY)." },
            { status: 503 }
          );
        }

        for (const doc of multiFiles) {
          const isPdfByExt = doc.name?.toLowerCase().endsWith(".pdf");
          const mimeType =
            doc.type && ALLOWED_RECEIPT_TYPES.has(doc.type)
              ? doc.type
              : isPdfByExt
              ? "application/pdf"
              : "";

          if (!mimeType) {
            return NextResponse.json(
              { error: `Unsupported file type for ${doc.name}. Use PNG, JPEG, WebP, or PDF.` },
              { status: 400 }
            );
          }
          if (doc.size > MAX_IMAGE_BYTES) {
            return NextResponse.json(
              { error: `${doc.name} exceeds the 4 MB file limit.` },
              { status: 413 }
            );
          }
          const buffer = Buffer.from(await doc.arrayBuffer());
          const extracted = await generateStructuredJson({
            contents: [
              {
                inlineData: {
                  mimeType,
                  data: buffer.toString("base64"),
                },
              },
              `Today is ${fallbackDate} (DD/MM/YYYY). Extract the expense from this receipt, UPI screenshot, or PDF bill.
- itemName: the actual purchased product or service (concise 3-8 words from the line items table). For e-commerce/tax invoices (e.g. Amazon, Flipkart, Myntra), NEVER use generic seller legal names like "Cocoblu Retail Limited", "Clicktech Retail", "Appario Retail", or "SuperComNet" as itemName. Only use the store/merchant name if no line items are listed (e.g. a plain UPI transfer screenshot).
- merchant: the seller/store/brand name if shown (else null).
- amount: positive final total paid (including tax/shipping, after discounts).
- createdAt: invoice/payment date in DD/MM/YYYY.`,
            ],
            schema: ReceiptExtractionSchema,
            systemInstruction:
              "You extract a single expense entry from a receipt, UPI screenshot, or PDF bill. Always prefer the actual purchased product/item description over marketplace seller legal names.",
          });
          aiCalls += 1;
          candidates.push({
            rawText: extracted.merchant || doc.name || "Receipt file",
            name: extracted.itemName,
            merchant: extracted.merchant || null,
            preserveName: true,
            amount: extracted.amount,
            createdAt: normalizeDateToDDMMYYYY(extracted.createdAt, fallbackDate),
          });
        }
      } else {
        return NextResponse.json(
          { error: "Attach a statement PDF or receipt images/PDFs to parse." },
          { status: 400 }
        );
      }
    } else {
      const body = await req.json();
      const parsed = BulkJsonSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Invalid candidate rows payload (1 to 500 rows required)." },
          { status: 400 }
        );
      }
      candidates = parsed.data.rows.map((r) => ({
        ...r,
        createdAt: normalizeDateToDDMMYYYY(r.createdAt, fallbackDate),
      }));
      skippedCount = parsed.data.skippedCount;
    }

    const validBudgetIds = new Set(budgets.map((b) => b.id));
    const existingFingerprints = new Set(
      existingExpenses.map((e) => e.fingerprint).filter(Boolean)
    );
    const seenInBatch = new Set();

    // Pass 1: deterministic fingerprint dedupe + saved MerchantRules (0 LLM tokens)
    const staged = candidates.map((row, idx) => {
      const fingerprint = computeExpenseFingerprint({
        email,
        name: row.name,
        amount: row.amount,
        createdAt: row.createdAt,
      });
      const isDuplicate =
        existingFingerprints.has(fingerprint) || seenInBatch.has(fingerprint);
      seenInBatch.add(fingerprint);

      const merchantKey = normalizeMerchantKey(row.name);
      const matchedRule = matchMerchantRule(row.name, rules);
      const ruleBudgetId =
        matchedRule && validBudgetIds.has(matchedRule.budgetId)
          ? matchedRule.budgetId
          : null;

      return {
        rowId: `row-${idx}`,
        rawText: row.rawText,
        name: row.name,
        merchant: row.merchant || null,
        preserveName: Boolean(row.preserveName),
        merchantKey,
        amount: Math.round(Number(row.amount) * 100) / 100,
        createdAt: row.createdAt,
        fingerprint,
        isDuplicate,
        budgetId: ruleBudgetId,
        matchSource: isDuplicate ? "duplicate" : ruleBudgetId ? "rule" : "unmatched",
        confidence: ruleBudgetId ? "high" : null,
      };
    });

    // Pass 2: batch unique unmatched merchant keys to Gemini (<= 35 per call)
    const uniqueMerchantKeys = [
      ...new Set(
        staged
          .filter((r) => !r.isDuplicate && r.matchSource === "unmatched")
          .map((r) => r.merchantKey)
      ),
    ];

    const aiMap = new Map();
    const maxAiMerchants = CHUNK_SIZE * MAX_AI_CHUNKS;
    const merchantsForAi = uniqueMerchantKeys.slice(0, maxAiMerchants);
    const cappedMerchants = Math.max(0, uniqueMerchantKeys.length - merchantsForAi.length);
    let aiError = "";

    if (merchantsForAi.length > 0 && isAiConfigured()) {
      const chunks = chunkArray(merchantsForAi, CHUNK_SIZE);
      for (const chunk of chunks) {
        try {
          const result = await generateStructuredJson({
            contents: [
              `Available budget envelopes (pick one id or null if unsure): ${JSON.stringify(budgets)}.`,
              `Unique merchant keys to classify: ${JSON.stringify(chunk)}.`,
              "Return one item per merchantKey with: merchantKey (exact input string), cleanName (short readable merchant label), budgetId (valid envelope id or null), and confidence (high|medium|low).",
            ].join("\n"),
            schema: MerchantBatchResponseSchema,
            systemInstruction:
              "You categorize unique bank/UPI merchant strings into the user's named budget envelopes. Never invent budgetIds outside the provided list.",
          });
          aiCalls += 1;
          for (const item of result.items) {
            const validId =
              item.budgetId !== null && validBudgetIds.has(item.budgetId)
                ? item.budgetId
                : null;
            aiMap.set(item.merchantKey.toLowerCase(), {
              cleanName: item.cleanName,
              budgetId: validId,
              confidence: item.confidence,
            });
          }
        } catch (err) {
          // Keep deterministically parsed rows & rule matches if AI is temporarily busy
          aiError = normalizeAiError(err).message;
          break;
        }
      }
    }

    const finalRows = staged.map((row) => {
      if (row.isDuplicate || row.matchSource === "rule") {
        return row;
      }
      const classified = aiMap.get(row.merchantKey.toLowerCase());
      const resolvedName = row.preserveName
        ? row.name
        : classified?.cleanName || row.name;
      if (classified && classified.budgetId !== null) {
        return {
          ...row,
          name: resolvedName,
          budgetId: classified.budgetId,
          matchSource: "ai",
          confidence: classified.confidence,
        };
      }
      return {
        ...row,
        name: resolvedName,
        matchSource: "unmatched",
        confidence: classified?.confidence || null,
      };
    });

    const summary = {
      total: finalRows.length,
      duplicates: finalRows.filter((r) => r.isDuplicate).length,
      matchedByRules: finalRows.filter((r) => r.matchSource === "rule").length,
      classifiedByAi: finalRows.filter((r) => r.matchSource === "ai").length,
      unmatched: finalRows.filter((r) => r.matchSource === "unmatched").length,
      uniqueMerchantsSentToAi: isAiConfigured() ? merchantsForAi.length : 0,
      cappedMerchants,
      aiCalls,
      aiConfigured: isAiConfigured(),
      aiError,
      skippedCount,
    };

    return NextResponse.json({ rows: finalRows, budgets, summary });
  } catch (err) {
    const { message, status } = normalizeAiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
