"use client";

import React, { useMemo } from "react";
import { SignIn, useClerk } from "@clerk/nextjs";
import { useTheme } from "next-themes";
import { AuthShell } from "@/components/auth-shell";

export default function SignInPage() {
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
      title="Open your personal budget ledger"
      subtitle="Sign in to check your category envelopes, log today's expenses, and review remaining balances."
    >
      <div className="w-full max-w-[400px]">
        {!loaded ? (
          <div className="w-full rounded-md border-2 border-foreground bg-surface p-6 space-y-2">
            <h2 className="font-display text-lg font-bold text-foreground">
              Sign in to BudgetBeam
            </h2>
            <p className="text-sm text-muted-foreground">
              Preparing your Clerk sign-in ledger...
            </p>
          </div>
        ) : (
          <SignIn
            path="/sign-in"
            routing="path"
            signUpUrl="/sign-up"
            appearance={appearance}
          />
        )}
      </div>
    </AuthShell>
  );
}
