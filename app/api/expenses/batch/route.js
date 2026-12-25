import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import moment from "moment";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, Expenses, MerchantRules } from "@/Utils/schema";
import { computeExpenseFingerprint } from "@/lib/fingerprint";

const BatchExpenseRowSchema = z.object({
  name: z.string().trim().min(1).max(200),
  amount: z.coerce.number().finite().positive(),
  createdAt: z
    .string()
    .trim()
    .refine((val) => moment(val, "DD/MM/YYYY", true).isValid(), {
      message: "Each row date must be a valid DD/MM/YYYY value.",
    }),
  budgetId: z.coerce.number().int().positive(),
  fingerprint: z
    .string()
    .trim()
    .regex(/^[0-9a-f]{64}$/)
    .optional(),
  rememberRule: z.boolean().optional().default(false),
  merchantPattern: z.string().trim().max(120).optional(),
});

const BatchRequestSchema = z.object({
  rows: z.array(BatchExpenseRowSchema).min(1).max(500),
});

function normalizePattern(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export async function POST(req) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = BatchRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid batch rows." },
      { status: 400 }
    );
  }

  const { rows } = parsed.data;
  const requestedBudgetIds = [...new Set(rows.map((r) => r.budgetId))];

  try {
    const ownedBudgets = await serverDb
      .select({ id: Budgets.id })
      .from(Budgets)
      .where(
        and(
          eq(Budgets.createdBy, email),
          inArray(Budgets.id, requestedBudgetIds)
        )
      );

    const ownedIds = new Set(ownedBudgets.map((b) => b.id));
    if (requestedBudgetIds.some((id) => !ownedIds.has(id))) {
      return NextResponse.json(
        { error: "One or more selected budget envelopes were not found." },
        { status: 404 }
      );
    }

    const valuesToInsert = rows.map((row) => ({
      name: row.name,
      amount: String(row.amount),
      budgetId: row.budgetId,
      createdAt: row.createdAt,
      fingerprint:
        row.fingerprint ||
        computeExpenseFingerprint({
          email,
          name: row.name,
          amount: row.amount,
          createdAt: row.createdAt,
        }),
    }));

    const inserted = await serverDb
      .insert(Expenses)
      .values(valuesToInsert)
      .returning({ id: Expenses.id });

    // Deduplicate rules in memory so repeated merchants only upsert once
    const ruleMap = new Map();
    for (const row of rows) {
      if (!row.rememberRule) continue;
      const pattern = normalizePattern(row.merchantPattern || row.name);
      if (pattern) ruleMap.set(pattern, row.budgetId);
    }

    const nowFormatted = moment().format("DD/MM/YYYY");
    for (const [pattern, budgetId] of ruleMap.entries()) {
      const [existing] = await serverDb
        .select({ id: MerchantRules.id })
        .from(MerchantRules)
        .where(
          and(
            eq(MerchantRules.createdBy, email),
            eq(MerchantRules.pattern, pattern)
          )
        )
        .limit(1);

      if (existing) {
        await serverDb
          .update(MerchantRules)
          .set({ budgetId, createdAt: nowFormatted })
          .where(eq(MerchantRules.id, existing.id));
      } else {
        await serverDb.insert(MerchantRules).values({
          pattern,
          budgetId,
          createdBy: email,
          createdAt: nowFormatted,
        });
      }
    }

    return NextResponse.json({ insertedCount: inserted.length }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not commit expense batch. Please try again." },
      { status: 500 }
    );
  }
}
