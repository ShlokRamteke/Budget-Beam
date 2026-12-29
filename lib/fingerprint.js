import { createHash } from "crypto";

function normalizeAmount(amount) {
  const numeric = Number(amount);
  return Number.isFinite(numeric) ? numeric.toFixed(2) : String(amount ?? "").trim();
}

function normalizeText(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function computeExpenseFingerprint({ email, name, amount, createdAt }) {
  const payload = [
    normalizeText(email),
    normalizeText(createdAt),
    normalizeAmount(amount),
    normalizeText(name),
  ].join("|");

  return createHash("sha256").update(payload).digest("hex");
}
