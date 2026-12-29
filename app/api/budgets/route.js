import { NextResponse } from "next/server";
import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, Expenses } from "@/Utils/schema";

export async function GET() {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  try {
    const budgets = await serverDb
      .select({
        ...getTableColumns(Budgets),
        totalSpend: sql`coalesce(sum(${Expenses.amount}), 0)`.mapWith(Number),
        totalItem: sql`count(${Expenses.id})`.mapWith(Number),
      })
      .from(Budgets)
      .leftJoin(Expenses, eq(Budgets.id, Expenses.budgetId))
      .where(eq(Budgets.createdBy, email))
      .groupBy(Budgets.id)
      .orderBy(desc(Budgets.id));

    return NextResponse.json({ budgets });
  } catch {
    return NextResponse.json(
      { error: "Could not load budgets." },
      { status: 500 }
    );
  }
}

const CreateBudgetSchema = z.object({
  name: z.string().trim().min(1).max(120),
  amount: z.coerce.number().finite().positive(),
  icon: z.string().trim().max(16).optional(),
});

export async function POST(req) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CreateBudgetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid budget fields." },
      { status: 400 }
    );
  }

  const { name, amount, icon } = parsed.data;

  try {
    const [budget] = await serverDb
      .insert(Budgets)
      .values({
        name,
        amount: String(amount),
        icon: icon || "📦",
        createdBy: email,
      })
      .returning();

    return NextResponse.json({ budget }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not create budget envelope. Please try again." },
      { status: 500 }
    );
  }
}
