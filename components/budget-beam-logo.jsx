import React from "react";
import { cn } from "@/lib/utils";

export function BudgetBeamLogo({
  className,
  showWordmark = true,
  compact = false,
  inverted = false,
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={compact ? 28 : 34}
        height={compact ? 28 : 34}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Registered postal stamp frame */}
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="6"
          className={
            inverted
              ? "fill-primary-foreground stroke-primary-foreground"
              : "fill-primary stroke-foreground"
          }
          strokeWidth="2"
        />
        {/* Envelope beam & folded tally mark */}
        <path
          d="M8 12.5L18 19.5L28 12.5"
          className={inverted ? "stroke-primary" : "stroke-primary-foreground"}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="8"
          y="10.5"
          width="20"
          height="15"
          rx="2.5"
          className={inverted ? "stroke-primary" : "stroke-primary-foreground"}
          strokeWidth="2.2"
        />
        {/* Vermilion ink seal */}
        <circle
          cx="27"
          cy="9"
          r="4"
          className={
            inverted
              ? "fill-stamp stroke-primary"
              : "fill-stamp stroke-background"
          }
          strokeWidth="1.5"
        />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "font-display font-bold tracking-tight leading-none",
            compact ? "text-base sm:text-xl" : "text-xl",
            inverted ? "text-primary-foreground" : "text-foreground"
          )}
        >
          Budget
          <span className={inverted ? "underline decoration-2 underline-offset-4" : "text-stamp"}>
            Beam
          </span>
        </span>
      )}
    </span>
  );
}
