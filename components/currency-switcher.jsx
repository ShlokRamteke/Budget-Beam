"use client";

import React from "react";
import { CURRENCIES, useCurrency } from "@/components/currency-provider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown } from "lucide-react";

export function CurrencySwitcher({ compact = false }) {
  const { currency, setCurrencyCode } = useCurrency();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size={compact ? "sm" : "default"}
          aria-label={`Select currency, current ${currency.code}`}
          className="gap-1.5 font-mono text-xs font-semibold tracking-tight border-foreground/25 bg-surface hover:bg-secondary"
        >
          <span className="text-primary">{currency.symbol}</span>
          <span>{currency.code}</span>
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[11rem]">
        {CURRENCIES.map((item) => {
          const active = item.code === currency.code;
          return (
            <DropdownMenuItem
              key={item.code}
              onClick={() => setCurrencyCode(item.code)}
              className="flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span className="font-mono font-bold w-4 text-center text-primary">
                  {item.symbol}
                </span>
                <span className="text-sm font-medium">{item.code}</span>
                <span className="text-xs text-muted-foreground">
                  {item.label}
                </span>
              </span>
              {active && <Check className="h-3.5 w-3.5 text-primary" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
