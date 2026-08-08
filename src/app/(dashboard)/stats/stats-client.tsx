"use client";

import { useMemo } from "react";
import { format, parseISO, startOfMonth } from "date-fns";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { AnimatedNumber } from "@/components/motion/animated-number";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { Transaction } from "@/types/database";
import { cn } from "@/lib/utils";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  })
    .format(amount)
    .replace("PHP", "₱");
}

const chartConfig = {
  income: {
    label: "Income",
    color: "#059669",
  },
  expenses: {
    label: "Expenses",
    color: "#e11d48",
  },
} satisfies ChartConfig;

export function StatsClient({ transactions }: { transactions: Transaction[] }) {
  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.transaction_type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expenses = transactions
      .filter((t) => t.transaction_type === "expense")
      .reduce((s, t) => s + t.amount, 0);

    const byCategory = new Map<string, number>();
    transactions
      .filter((t) => t.transaction_type === "expense")
      .forEach((t) => {
        const key = t.category || "Other";
        byCategory.set(key, (byCategory.get(key) || 0) + t.amount);
      });

    const categories = [...byCategory.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    const byMonth = new Map<string, { income: number; expenses: number }>();
    transactions.forEach((t) => {
      const key = format(startOfMonth(parseISO(t.transaction_date)), "yyyy-MM");
      const current = byMonth.get(key) || { income: 0, expenses: 0 };
      if (t.transaction_type === "income") current.income += t.amount;
      else current.expenses += t.amount;
      byMonth.set(key, current);
    });

    const months = [...byMonth.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([key, value]) => ({
        month: format(parseISO(`${key}-01`), "MMM"),
        income: Math.round(value.income),
        expenses: Math.round(value.expenses),
      }));

    return { income, expenses, net: income - expenses, categories, months };
  }, [transactions]);

  const maxCategory = Math.max(...stats.categories.map(([, v]) => v), 1);

  return (
    <div className="space-y-4">
      <header className="space-y-0.5">
        <h1 className="text-base font-semibold tracking-tight">Stats</h1>
        <p className="text-muted-foreground text-xs">
          Where money moved this year.
        </p>
      </header>

      <section className="border-border bg-card rounded-2xl border p-4">
        <p className="text-muted-foreground text-[11px] font-medium tracking-wide uppercase">
          Net this year
        </p>
        <p
          className={cn(
            "font-mono-amount mt-2 text-2xl font-semibold tracking-tight",
            stats.net >= 0
              ? "text-foreground"
              : "text-rose-700 dark:text-rose-400"
          )}
        >
          <AnimatedNumber value={stats.net} format={formatCurrency} />
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="bg-background rounded-xl px-3 py-2 dark:bg-[#151515]">
            <p className="text-muted-foreground text-[10px] tracking-wide uppercase">
              Income
            </p>
            <p className="font-mono-amount mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(stats.income)}
            </p>
          </div>
          <div className="bg-background rounded-xl px-3 py-2 dark:bg-[#151515]">
            <p className="text-muted-foreground text-[10px] tracking-wide uppercase">
              Expenses
            </p>
            <p className="font-mono-amount mt-1 text-sm font-semibold text-rose-700 dark:text-rose-400">
              {formatCurrency(stats.expenses)}
            </p>
          </div>
        </div>
      </section>

      <section className="border-border bg-card rounded-2xl border p-4">
        <h2 className="mb-3 text-[13px] font-semibold">Monthly flow</h2>
        {stats.months.length === 0 ? (
          <p className="text-muted-foreground text-xs">Not enough data yet.</p>
        ) : (
          <ChartContainer config={chartConfig} className="min-h-[220px] w-full">
            <BarChart accessibilityLayer data={stats.months}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar dataKey="income" fill="var(--color-income)" radius={4} />
              <Bar dataKey="expenses" fill="var(--color-expenses)" radius={4} />
            </BarChart>
          </ChartContainer>
        )}
      </section>

      <section className="border-border bg-card rounded-2xl border p-4">
        <h2 className="mb-3 text-[13px] font-semibold">
          Top expense categories
        </h2>
        {stats.categories.length === 0 ? (
          <p className="text-muted-foreground text-xs">No expenses yet.</p>
        ) : (
          <ul className="space-y-2">
            {stats.categories.map(([name, amount]) => (
              <li
                key={name}
                className="bg-background rounded-xl px-3 py-2.5 dark:bg-[#151515]"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{name}</span>
                  <span className="font-mono-amount text-muted-foreground text-xs">
                    {formatCurrency(amount)}
                  </span>
                </div>
                <div className="bg-muted mt-2 h-1.5 overflow-hidden rounded-full">
                  <div
                    className="bg-primary/80 h-full rounded-full"
                    style={{ width: `${(amount / maxCategory) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
