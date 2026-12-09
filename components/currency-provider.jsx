"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export const CURRENCIES = [
  { code: "INR", symbol: "₹", label: "Indian Rupee", locale: "en-IN" },
  { code: "USD", symbol: "$", label: "US Dollar", locale: "en-US" },
  { code: "EUR", symbol: "€", label: "Euro", locale: "de-DE" },
  { code: "GBP", symbol: "£", label: "British Pound", locale: "en-GB" },
];

const STORAGE_KEY = "budgetbeam-currency";

const CurrencyContext = createContext({
  currency: CURRENCIES[0],
  setCurrencyCode: () => {},
  formatAmount: (value) => `₹${Number(value || 0)}`,
});

export function CurrencyProvider({ children }) {
  const [currencyCode, setCurrencyCodeState] = useState("INR");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && CURRENCIES.some((c) => c.code === saved)) {
        setCurrencyCodeState(saved);
      }
    } catch {
      // Ignore storage read errors in restricted environments
    }
  }, []);

  const setCurrencyCode = (code) => {
    if (!CURRENCIES.some((c) => c.code === code)) return;
    setCurrencyCodeState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Ignore storage write errors
    }
  };

  const currency =
    CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];

  const formatAmount = (value, options = {}) => {
    const num = Number(value);
    const safeNum = Number.isFinite(num) ? num : 0;
    const { compact = false } = options;

    try {
      return new Intl.NumberFormat(currency.locale, {
        style: "currency",
        currency: currency.code,
        notation: compact ? "compact" : "standard",
        maximumFractionDigits: safeNum % 1 === 0 ? 0 : 2,
      }).format(safeNum);
    } catch {
      return `${currency.symbol}${safeNum.toLocaleString()}`;
    }
  };

  return (
    <CurrencyContext.Provider
      value={{ currency, setCurrencyCode, formatAmount }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
