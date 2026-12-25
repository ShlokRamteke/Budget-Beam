import moment from "moment";

export function formatCurrencySimple(value, currencyCode = "INR") {
  const num = Number(value);
  const safe = Number.isFinite(num) ? num : 0;
  const locale =
    currencyCode === "INR"
      ? "en-IN"
      : currencyCode === "EUR"
      ? "de-DE"
      : currencyCode === "GBP"
      ? "en-GB"
      : "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
    }).format(safe);
  } catch {
    return `${currencyCode} ${Math.round(safe)}`;
  }
}

export function computePacingMetrics(budgetList = [], now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysElapsed = Math.max(1, Math.min(daysInMonth, now.getDate()));
  const monthProgressPct = Math.round((daysElapsed / daysInMonth) * 100);

  let totalBudget = 0;
  let totalSpend = 0;

  const envelopes = (budgetList || []).map((item) => {
    const allocated = Number(item.amount || 0);
    const spent = Number(item.totalSpend || 0);
    const remaining = allocated - spent;
    const spentPct =
      allocated > 0
        ? Math.round((spent / allocated) * 100)
        : spent > 0
        ? 100
        : 0;
    const projectedMonthEndSpend =
      Math.round((spent / daysElapsed) * daysInMonth * 100) / 100;

    totalBudget += allocated;
    totalSpend += spent;

    let status = "on_track";
    if (spent > allocated) {
      status = "over_limit";
    } else if (
      spentPct >= Math.min(95, monthProgressPct + 15) ||
      (allocated > 0 && projectedMonthEndSpend > allocated)
    ) {
      status = "watch";
    }

    return {
      id: item.id,
      name: item.name,
      allocated,
      spent,
      remaining,
      spentPct,
      projectedMonthEndSpend,
      status,
    };
  });

  const severityRank = { over_limit: 0, watch: 1, on_track: 2 };
  const attentionEnvelopes = [...envelopes]
    .sort(
      (a, b) =>
        severityRank[a.status] - severityRank[b.status] ||
        b.spentPct - a.spentPct
    )
    .slice(0, 3);

  const remaining = totalBudget - totalSpend;
  const utilizationPct =
    totalBudget > 0 ? Math.round((totalSpend / totalBudget) * 100) : 0;

  return {
    daysInMonth,
    daysElapsed,
    monthProgressPct,
    totals: {
      totalBudget,
      totalSpend,
      remaining,
      utilizationPct,
    },
    envelopes,
    attentionEnvelopes,
  };
}

export function buildFallbackPacingNotes(metrics, currencyCode = "INR") {
  if (!metrics || !metrics.envelopes?.length) return [];

  const notes = [];
  for (const env of metrics.attentionEnvelopes.slice(0, 2)) {
    if (env.status === "over_limit") {
      notes.push({
        budgetName: env.name,
        severity: "alert",
        message: `${env.name} is over by ${formatCurrencySimple(
          Math.abs(env.remaining),
          currencyCode
        )} (${env.spentPct}% used).`,
      });
    } else if (env.status === "watch") {
      notes.push({
        budgetName: env.name,
        severity: "warn",
        message: `${env.name} is at ${env.spentPct}% with ${
          metrics.daysInMonth - metrics.daysElapsed
        } days left; projected ${formatCurrencySimple(
          env.projectedMonthEndSpend,
          currencyCode
        )}.`,
      });
    }
  }

  if (notes.length === 0) {
    notes.push({
      budgetName: "All envelopes",
      severity: "info",
      message: `Spending is at ${metrics.totals.utilizationPct}% of total allocation, tracking within ${metrics.monthProgressPct}% month progress.`,
    });
  }

  return notes;
}

export function applySmartFilter(expensesList = [], filter) {
  if (!filter) return expensesList;

  const budgetIdSet =
    Array.isArray(filter.budgetIds) && filter.budgetIds.length > 0
      ? new Set(filter.budgetIds.map(Number))
      : null;
  const minAmt =
    filter.minAmount !== null &&
    filter.minAmount !== undefined &&
    Number.isFinite(Number(filter.minAmount))
      ? Number(filter.minAmount)
      : null;
  const maxAmt =
    filter.maxAmount !== null &&
    filter.maxAmount !== undefined &&
    Number.isFinite(Number(filter.maxAmount))
      ? Number(filter.maxAmount)
      : null;
  const dateFrom =
    typeof filter.dateFrom === "string" &&
    moment(filter.dateFrom, "YYYY-MM-DD", true).isValid()
      ? filter.dateFrom
      : null;
  const dateTo =
    typeof filter.dateTo === "string" &&
    moment(filter.dateTo, "YYYY-MM-DD", true).isValid()
      ? filter.dateTo
      : null;
  const textQ =
    typeof filter.textQuery === "string"
      ? filter.textQuery.trim().toLowerCase()
      : "";

  return expensesList.filter((item) => {
    if (budgetIdSet && !budgetIdSet.has(Number(item?.budgetId))) return false;

    const amt = Number(item?.amount ?? 0);
    if (minAmt !== null && amt < minAmt) return false;
    if (maxAmt !== null && amt > maxAmt) return false;

    if (dateFrom || dateTo) {
      const parsed = moment(item?.createdAt, "DD/MM/YYYY", true);
      if (!parsed.isValid()) return false;
      const iso = parsed.format("YYYY-MM-DD");
      if (dateFrom && iso < dateFrom) return false;
      if (dateTo && iso > dateTo) return false;
    }

    if (textQ) {
      const hay = `${item?.name || ""} ${item?.budgetName || ""}`.toLowerCase();
      if (!hay.includes(textQ)) return false;
    }

    return true;
  });
}
