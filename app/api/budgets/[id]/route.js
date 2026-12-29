import { NextResponse } from "next/server";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, Expenses } from "@/Utils/schema";

const UpdateBudgetSchema = z.object({
  name: z.string().trim().min(1).max(120),
  amount: z.coerce.number().finite().positive(),
  icon: z.string().trim().max(16).optional(),
});

function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_req, { params }) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  const budgetId = parseId(params?.id);
  if (!budgetId) {
    return NextResponse.json({ error: "Invalid budget ID." }, { status: 400 });
  }

  try {
    const [budget] = await serverDb
      .select({
        ...getTableColumns(Budgets),
        totalSpend: sql`coalesce(sum(${Expenses.amount}), 0)`.mapWith(Number),
        totalItem: sql`count(${Expenses.id})`.mapWith(Number),
      })
      .from(Budgets)
      .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(and(eq(Budgets.createdBy, email), eq(Budgets.id, budgetId)))
      .groupBy(Budgets.id);

    if (!budget) {
      return NextResponse.json(
        { error: "Budget envelope not found." },
        { status: 404 }
      );
    }

    const expenses = await serverDb
      .select({
        id: Expenses.id,
        name: Expenses.name,
        amount: Expenses.amount,
        createdAt: Expenses.createdAt,
        budgetId: Expenses.budgetId,
      })
      .from(Expenses)
      .where(eq(Expenses.budgetId, budgetId))
      .orderBy(desc(Expenses.id));

    return NextResponse.json({ budget, expenses });
  } catch {
    return NextResponse.json(
      { error: "Could not load budget details." },
      { status: 500 }
    );
  }
}

export async function PATCH(req, { params }) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  const budgetId = parseId(params?.id);
  if (!budgetId) {
    return NextResponse.json({ error: "Invalid budget ID." }, { status: 400 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = UpdateBudgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid budget fields." },
      { status: 400 }
    );
  }

  try {
    const [updated] = await serverDb
      .update(Budgets)
      .set({
        name: parsed.data.name,
        amount: String(parsed.data.amount),
        icon: parsed.data.icon || "📦",
      })
      .where(and(eq(Budgets.id, budgetId), eq(Budgets.createdBy, email)))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Budget envelope not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ budget: updated });
  } catch {
    return NextResponse.json(
      { error: "Could not update budget." },
      { status: 500 }
    );
  }
}

export async function DELETE(_req, { params }) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  const budgetId = parseId(params?.id);
  if (!budgetId) {
    return NextResponse.json({ error: "Invalid budget ID." }, { status: 400 });
  }

  try {
    const [owned] = await serverDb
      .select({ id: Budgets.id })
      .from(Budgets)
      .where(and(eq(Budgets.id, budgetId), eq(Budgets.createdBy, email)))
      .limit(1);

    if (!owned) {
      return NextResponse.json(
        { error: "Budget envelope not found." },
        { status: 404 }
      );
    }

    await serverDb.delete(Expenses).where(eq(Expenses.budgetId, budgetId));
    await serverDb
      .delete(Budgets)
      .where(and(eq(Budgets.id, budgetId), eq(Budgets.createdBy, email)));

    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete budget." },
      { status: 500 }
    );
  }
}
