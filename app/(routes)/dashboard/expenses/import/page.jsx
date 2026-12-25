import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BulkImportWorkbench from "./_components/BulkImportWorkbench";

export default function BulkImportPage() {
  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <Link
            href="/dashboard/expenses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Expenses
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Bulk Import Expenses
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload a bank/UPI CSV, digital PDF statement, receipt screenshots, or pasted lines. Review every row before writing to your ledger.
          </p>
        </div>
      </div>

      <BulkImportWorkbench />
    </div>
  );
}
