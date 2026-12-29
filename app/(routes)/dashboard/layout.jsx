"use client";

import React, { useEffect } from "react";
import SideNav from "./_components/SideNav";
import DashboardHeader from "./_components/DashboardHeader";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

function Dashboardlayout({ children }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && user?.primaryEmailAddress?.emailAddress) {
      checkUserBudgets();
    }
  }, [isLoaded, user]);

  const checkUserBudgets = async () => {
    try {
      const res = await fetch("/api/budgets");
      if (!res.ok) return;
      const data = await res.json();

      if (data?.budgets?.length === 0) {
        router.replace("/dashboard/budgets");
      }
    } catch {
      // Allow UI to render gracefully if DB check encounters a transient error
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="fixed inset-y-0 left-0 hidden w-64 md:block z-20">
        <SideNav />
      </div>
      <div className="md:pl-64 flex min-h-screen flex-col">
        <DashboardHeader />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

export default Dashboardlayout;
