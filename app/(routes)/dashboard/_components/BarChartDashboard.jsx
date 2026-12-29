"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTheme } from "next-themes";
import { useCurrency } from "@/components/currency-provider";

function CustomTooltip({ active, payload, label, formatAmount }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-md border border-foreground/30 bg-popover px-3.5 py-2.5 text-popover-foreground shadow-md text-xs space-y-1.5">
      <p className="font-display font-bold text-sm">{label}</p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-5"
        >
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono font-semibold tabular-nums text-foreground">
            {formatAmount(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function BarChartDashboard({ budgetList }) {
  const { resolvedTheme } = useTheme();
  const { formatAmount, currency } = useCurrency();
  const isDark = resolvedTheme === "dark";

  const chartData = (budgetList || []).map((item) => ({
    name: item.name,
    amount: Number(item.amount || 0),
    totalSpend: Number(item.totalSpend || 0),
  }));

  const allocatedColor = isDark ? "#60A5FA" : "#1D4ED8";
  const spentColor = isDark ? "#FF6B42" : "#DF4A20";
  const gridColor = isDark ? "rgba(255,255,255,0.09)" : "rgba(20,20,19,0.09)";
  const axisColor = isDark ? "#a5a7ad" : "#57534e";

  return (
    <div className="rounded-md border border-border bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Budget vs. Spend Activity
          </h2>
          <p className="text-xs text-muted-foreground">
            Side-by-side comparison per envelope ({currency.code})
          </p>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-[260px] items-center justify-center rounded-sm border border-dashed border-border bg-background/50 px-6 text-center text-sm text-muted-foreground">
          Create your first budget envelope to visualize allocation vs. spend.
        </div>
      ) : (
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
              barGap={6}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={gridColor}
              />
              <XAxis
                dataKey="name"
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={{ stroke: gridColor }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: axisColor, fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) =>
                  formatAmount(val, { compact: true })
                }
              />
              <Tooltip
                cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "rgba(20,20,19,0.04)" }}
                content={<CustomTooltip formatAmount={formatAmount} />}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              />
              <Bar
                dataKey="amount"
                name="Allocated"
                fill={allocatedColor}
                radius={[3, 3, 0, 0]}
                maxBarSize={36}
              />
              <Bar
                dataKey="totalSpend"
                name="Spent"
                fill={spentColor}
                radius={[3, 3, 0, 0]}
                maxBarSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default BarChartDashboard;
