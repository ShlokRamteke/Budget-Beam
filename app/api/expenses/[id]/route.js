import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { requireAuthenticatedEmail } from "@/Utils/authServer";
import { serverDb } from "@/Utils/serverDb";
import { Budgets, Expenses } from "@/Utils/schema";

export async function DELETE(_req, { params }) {
  const { email, response } = await requireAuthenticatedEmail();
  if (response) return response;

  const expenseId = Number(params?.id);
  if (!Number.isInteger(expenseId) || expenseId <= 0) {
    return NextResponse.json({ error: "Invalid expense ID." }, { status: 400 });
  }

  try {
    const [owned] = await serverDb
      .select({ id: Expenses.id })
      .from(Expenses)
      .innerJoin(Budgets, eq(Expenses.budgetId, Budgets.id))
      .where(and(eq(Expenses.id, expenseId), eq(Budgets.createdBy, email)))
      .limit(1);

    if (!owned) {
      return NextResponse.json(
        { error: "Expense not found." },
        { status: 404 }
      );
    }

    await serverDb.delete(Expenses).where(eq(Expenses.id, expenseId));
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete expense." },
      { status: 500 }
    );
  }
}
