import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import moment from "moment";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, Expenses, MerchantRules } from "@/Utils/schema";
import { computeExpenseFingerprint } from "@/lib/fingerprint";

const CreateExpenseSchema = z.object({
  name: z.string().trim().min(1).max(200),
  amount: z.coerce.number().finite().positive(),
  budgetId: z.coerce.number().int().positive(),
  createdAt: z
    .string()
    .trim()
    .refine((val) => moment(val, "DD/MM/YYYY", true).isValid(), {
      message: "Date must be a valid DD/MM/YYYY value.",
    }),
  rememberMerchant: z.boolean().optional().default(false),
  merchantPattern: z.string().trim().max(120).optional(),
});

function normalizePattern(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export async function GET() {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  try {
    const expenses = await serverDb
      .select({
        id: Expenses.id,
        name: Expenses.name,
        amount: Expenses.amount,
        createdAt: Expenses.createdAt,
        budgetName: Budgets.name,
        budgetId: Budgets.id,
      })
      .from(Budgets)
      .rightJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(eq(Budgets.createdBy, email))
      .orderBy(desc(Expenses.id));

    return NextResponse.json({ expenses });
  } catch {
    return NextResponse.json(
      { error: "Could not load expenses." },
      { status: 500 }
    );
  }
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

  const parsed = CreateExpenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid expense fields." },
      { status: 400 }
    );
  }

  const { name, amount, budgetId, createdAt, rememberMerchant, merchantPattern } =
    parsed.data;

  try {
    const [budget] = await serverDb
      .select({ id: Budgets.id })
      .from(Budgets)
      .where(and(eq(Budgets.id, budgetId), eq(Budgets.createdBy, email)))
      .limit(1);

    if (!budget) {
      return NextResponse.json(
        { error: "Budget envelope not found." },
        { status: 404 }
      );
    }

    const fingerprint = computeExpenseFingerprint({
      email,
      name,
      amount,
      createdAt,
    });

    const [expense] = await serverDb
      .insert(Expenses)
      .values({
        name,
        amount: String(amount),
        budgetId,
        createdAt,
        fingerprint,
      })
      .returning();

    if (rememberMerchant) {
      const pattern = normalizePattern(merchantPattern || name);
      if (pattern) {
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

        const nowFormatted = moment().format("DD/MM/YYYY");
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
    }

    return NextResponse.json({ expense }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not save expense. Please try again." },
      { status: 500 }
    );
  }
}
