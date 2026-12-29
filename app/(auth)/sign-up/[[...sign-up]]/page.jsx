"use client";

import React, { useMemo } from "react";
import { SignUp, useClerk } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { AuthShell } from "@/components/auth-shell";

export default function SignUpPage() {
  const { resolvedTheme } = useTheme();
  const { loaded } = useClerk();
  const isDark = resolvedTheme === "dark";

  const appearance = useMemo(
    () => ({
      variables: {
        colorPrimary: isDark ? "#60A5FA" : "#1D4ED8",
        colorBackground: isDark ? "#191B20" : "#FAF8F3",
        colorText: isDark ? "#F2EFE7" : "#141413",
        colorTextSecondary: isDark ? "#ACA89E" : "#5E5B54",
        colorInputBackground: isDark ? "#121316" : "#F7F4EC",
        colorInputText: isDark ? "#F2EFE7" : "#141413",
        borderRadius: "6px",
      },
      elements: {
        rootBox: "w-full flex justify-center",
        card: "w-full border-2 border-foreground shadow-none rounded-md",
        formButtonPrimary: "font-semibold shadow-none",
      },
    }),
    [isDark]
  );

  return (
    <AuthShell
      title="Start your first budget envelope"
      subtitle="Create an account to organize monthly spending categories and keep every expense tied to a clear ceiling."
    >
      <div className="w-full max-w-[400px]">
        {!loaded ? (
          <div className="w-full rounded-md border-2 border-foreground bg-surface p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-foreground">
              Create your BudgetBeam account
            </h2>
            <p className="text-sm text-muted-foreground">
              Preparing your Clerk registration ledger...
            </p>
          </div>
        ) : (
          <SignUp
            path="/sign-up"
            routing="path"
            signInUrl="/sign-in"
            appearance={appearance}
          />
        )}
      </div>
    </AuthShell>
  );
}
