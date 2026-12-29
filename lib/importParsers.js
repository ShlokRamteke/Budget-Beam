import Papa from "papaparse";
import moment from "moment";

const DATE_FORMATS = [
  "DD/MM/YYYY",
  "D/M/YYYY",
  "DD-MM-YYYY",
  "D-M-YYYY",
  "YYYY-MM-DD",
  "YYYY/MM/DD",
  "DD/MM/YY",
  "DD-MM-YY",
  "DD MMM YYYY",
  "D MMM YYYY",
  "DD MMM YY",
  "D MMM YY",
  "MMM DD, YYYY",
];

const HEADER_MATCHERS = {
  date: ["txn date", "transaction date", "value date", "posted date", "posting date", "date"],
  description: [
    "narration",
    "description",
    "particulars",
    "merchant",
    "details",
    "remarks",
    "memo",
    "payee",
    "transaction details",
  ],
  debit: ["withdrawal amt", "withdrawal amt.", "withdrawal", "debit amount", "debit", "dr", "outflow", "spent"],
  credit: ["deposit amt", "deposit amt.", "deposit", "credit amount", "credit", "cr", "inflow", "received"],
  amount: ["amount", "txn amount", "transaction amount", "value"],
};

const DATE_TOKEN_RE =
  /\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}[/-]\d{1,2}[/-]\d{1,2}|\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{2,4})\b/i;

const AMOUNT_TOKEN_RE =
  /(?:₹|rs\.?|inr|usd|eur|gbp|\$|€|£)?\s*([\d,]+(?:\.\d{1,2})?)\s*(dr|cr)?/gi;

const CREDIT_HINT_RE = /\b(credited|credit|deposit|received|refund|salary|cashback)\b/i;
const DEBIT_HINT_RE = /\b(debited|debit|paid|spent|purchase|withdrawal|sent to|txn|upi|card|bill)\b/i;

export function normalizeDateToDDMMYYYY(raw, fallback = moment().format("DD/MM/YYYY")) {
  const cleaned = String(raw ?? "").trim().replace(/\s+/g, " ");
  if (!cleaned) return fallback;
  const parsed = moment(cleaned, DATE_FORMATS, true);
  return parsed.isValid() ? parsed.format("DD/MM/YYYY") : fallback;
}

export function parseAmountValue(raw) {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : NaN;
  const str = String(raw ?? "").trim();
  if (!str) return NaN;
  const cleaned = str
    .replace(/(?:₹|rs\.?|inr|usd|eur|gbp|\$|€|£|,|\s)/gi, "")
    .replace(/(?:dr|cr)\.?$/i, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : NaN;
}

export function normalizeMerchantKey(raw) {
  const cleaned = String(raw ?? "")
    .toLowerCase()
    .replace(/upi[/\-\s]*/g, " ")
    .replace(/\b(?:pos|imps|neft|rtgs|ach|ecs|ref|txn|order|inv|id)\b/g, " ")
    .replace(/\b[a-z0-9._%+-]+@[a-z0-9.-]+\b/g, " ")
    .replace(/\b\d{4,}\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "unknown merchant";
  return cleaned.split(" ").slice(0, 4).join(" ");
}

function findHeader(headers, candidates) {
  const normalized = headers.map((h) => ({
    raw: h,
    key: String(h || "")
      .trim()
      .toLowerCase()
      .replace(/[()]/g, "")
      .replace(/\s+/g, " "),
  }));

  for (const candidate of candidates) {
    const exact = normalized.find((h) => h.key === candidate);
    if (exact) return exact.raw;
  }
  for (const candidate of candidates) {
    const partial = normalized.find((h) => h.key.includes(candidate));
    if (partial) return partial.raw;
  }
  return null;
}

export function parseCsvText(csvText, fallbackDate = moment().format("DD/MM/YYYY")) {
  const parsed = Papa.parse(String(csvText || "").trim(), {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  const headers = parsed.meta?.fields || [];
  const detectedColumns = {
    date: findHeader(headers, HEADER_MATCHERS.date),
    description: findHeader(headers, HEADER_MATCHERS.description),
    debit: findHeader(headers, HEADER_MATCHERS.debit),
    credit: findHeader(headers, HEADER_MATCHERS.credit),
    amount: findHeader(headers, HEADER_MATCHERS.amount),
  };

  const rows = [];
  let skippedCount = 0;

  for (const record of parsed.data || []) {
    const rawDesc = detectedColumns.description
      ? String(record[detectedColumns.description] ?? "").trim()
      : "";
    const rawDate = detectedColumns.date
      ? String(record[detectedColumns.date] ?? "").trim()
      : "";

    let amount = NaN;
    if (detectedColumns.debit) {
      const debitVal = parseAmountValue(record[detectedColumns.debit]);
      const creditVal = detectedColumns.credit
        ? parseAmountValue(record[detectedColumns.credit])
        : NaN;

      if (Number.isFinite(debitVal) && debitVal > 0) {
        amount = debitVal;
      } else if (Number.isFinite(creditVal) && creditVal > 0) {
        skippedCount += 1;
        continue;
      }
    } else if (detectedColumns.amount) {
      const rawAmt = String(record[detectedColumns.amount] ?? "").trim();
      const creditVal = detectedColumns.credit
        ? parseAmountValue(record[detectedColumns.credit])
        : NaN;

      if (Number.isFinite(creditVal) && creditVal > 0) {
        skippedCount += 1;
        continue;
      }
      if (/cr\.?$/i.test(rawAmt) || /^\+/.test(rawAmt)) {
        skippedCount += 1;
        continue;
      }
      const parsedAmt = parseAmountValue(rawAmt);
      if (Number.isFinite(parsedAmt)) {
        // Some bank CSVs export debits as negative numbers
        amount = Math.abs(parsedAmt);
      }
    }

    if (!rawDesc || !Number.isFinite(amount) || amount <= 0) {
      skippedCount += 1;
      continue;
    }

    const createdAt = normalizeDateToDDMMYYYY(rawDate, fallbackDate);
    rows.push({
      rawText: [rawDate, rawDesc, amount].filter(Boolean).join(" | "),
      name: rawDesc.replace(/\s+/g, " ").slice(0, 120),
      amount: Math.round(amount * 100) / 100,
      createdAt,
    });
  }

  return { rows, skippedCount, detectedColumns };
}

function pickBestAmountFromLine(line) {
  const matches = [];
  for (const m of line.matchAll(AMOUNT_TOKEN_RE)) {
    const raw = m[1];
    const suffix = (m[2] || "").toLowerCase();
    // Skip bare 4-digit years and long reference/card numbers
    const digitsOnly = raw.replace(/[,.]/g, "");
    if (digitsOnly.length > 9) continue;
    const value = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(value) || value <= 0) continue;
    const index = m.index ?? 0;
    const hasCurrencyOrDecimal =
      /(?:₹|rs\.?|inr|usd|eur|gbp|\$|€|£)/i.test(m[0]) || raw.includes(".");
    matches.push({ value, suffix, index, raw: m[0], hasCurrencyOrDecimal });
  }
  if (!matches.length) return null;

  const explicit = matches.filter((m) => m.hasCurrencyOrDecimal || m.suffix === "dr");
  return (explicit.length ? explicit[0] : matches[matches.length - 1]);
}

export function parseRawLines(text, fallbackDate = moment().format("DD/MM/YYYY")) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line.length >= 4);

  const rows = [];
  let skippedCount = 0;

  for (const line of lines) {
    // Skip header/balance lines and pure credit SMS/statement lines
    if (
      /^(date|txn|particulars|description|opening balance|closing balance|total|page\s+\d)/i.test(
        line
      )
    ) {
      skippedCount += 1;
      continue;
    }

    if (CREDIT_HINT_RE.test(line) && !DEBIT_HINT_RE.test(line)) {
      skippedCount += 1;
      continue;
    }

    const dateMatch = line.match(DATE_TOKEN_RE);
    const lineWithoutDate = dateMatch ? line.replace(dateMatch[0], " ") : line;
    const amountMatch = pickBestAmountFromLine(lineWithoutDate);

    if (!amountMatch || amountMatch.suffix === "cr") {
      skippedCount += 1;
      continue;
    }

    const desc = lineWithoutDate
      .replace(amountMatch.raw, " ")
      .replace(/[|•;]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 120);

    if (!desc || desc.length < 2) {
      skippedCount += 1;
      continue;
    }

    rows.push({
      rawText: line.slice(0, 240),
      name: desc,
      amount: Math.round(amountMatch.value * 100) / 100,
      createdAt: dateMatch
        ? normalizeDateToDDMMYYYY(dateMatch[1], fallbackDate)
        : fallbackDate,
    });
  }

  return { rows, skippedCount };
}

export async function extractCandidatesFromPdfBuffer(
  buffer,
  fallbackDate = moment().format("DD/MM/YYYY")
) {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  let text = "";
  try {
    const result = await parser.getText();
    text = String(result?.text || "");
  } finally {
    await parser.destroy().catch(() => {});
  }

  if (text.trim().length < 30) {
    return { rows: [], skippedCount: 0, isScanned: true };
  }

  const parsed = parseRawLines(text, fallbackDate);
  return { ...parsed, isScanned: false };
}
