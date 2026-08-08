"use client";

import { cn } from "@/lib/utils";
import React from "react";

interface SlimBalanceCardProps {
  income: number;
  expenses: number;
  total: number;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
    .format(Math.abs(amount))
    .replace("PHP", "₱");
}

export function SlimBalanceCard({
  income,
  expenses,
  total,
}: SlimBalanceCardProps): React.JSX.Element {
  const items = [
    {
      label: "Income",
      value: income,
      className: "text-emerald-700 dark:text-emerald-400",
      bar: "bg-emerald-500/15",
    },
    {
      label: "Expenses",
      value: expenses,
      className: "text-rose-700 dark:text-rose-400",
      bar: "bg-rose-500/15",
    },
    {
      label: "Net",
      value: total,
      className:
        total >= 0 ? "text-foreground" : "text-rose-700 dark:text-rose-400",
      bar: "bg-muted/80",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <div
          key={item.label}
          className={cn("rounded-xl px-2.5 py-3 text-center", item.bar)}
        >
          <p className="text-muted-foreground mb-1 text-[11px] font-medium">
            {item.label}
          </p>
          <p
            className={cn(
              "font-mono-amount text-xs font-semibold sm:text-sm",
              item.className
            )}
          >
            {item.label === "Net" && item.value > 0 ? "+" : ""}
            {item.label === "Net" && item.value < 0 ? "-" : ""}
            {formatCurrency(item.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
