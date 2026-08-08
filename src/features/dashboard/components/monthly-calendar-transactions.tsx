"use client";

import React, { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  addMonths,
  format,
  isSameMonth,
  isToday,
  parseISO,
  subMonths,
} from "date-fns";
import { Transaction } from "@/types/database";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "@/lib/ease";
import { SlimBalanceCard } from "@/features/dashboard/components/slim-balance-cards";
import { BalanceOverview } from "@/features/dashboard/components/balance-overview";
import { ShaderBanner } from "@/features/dashboard/components/shader-banner";
import {
  SwipeableList,
  type SwipeableListItem,
} from "@/components/motion/swipeable-list";
import { useAppShell } from "./app-shell-context";

interface MonthlyCalendarTransactionsProps {
  transactions: Transaction[];
  viewMonth: Date;
  onMonthChange: (month: Date) => void;
  searchQuery?: string;
  onTransactionUpdated?: (tx: Transaction) => void;
  onTransactionDeleted?: (id: string) => void;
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

function emitToast(
  title: string,
  description?: string,
  status: "success" | "error" | "info" = "info"
) {
  window.dispatchEvent(
    new CustomEvent("sukli:toast", {
      detail: { title, description, status },
    })
  );
}

export function MonthlyCalendarTransactions({
  transactions,
  viewMonth,
  onMonthChange,
  searchQuery = "",
  onTransactionDeleted,
}: MonthlyCalendarTransactionsProps): React.JSX.Element {
  const reduce = useReducedMotion();
  const { openEditTransaction } = useAppShell();

  const monthlyTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const transactionDate = parseISO(transaction.transaction_date);
      if (!isSameMonth(transactionDate, viewMonth)) return false;
      if (!q) return true;
      const hay = [
        transaction.merchant_name,
        transaction.category,
        transaction.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [transactions, viewMonth, searchQuery]);

  const groupedTransactions = useMemo(() => {
    const grouped: Record<string, Transaction[]> = {};
    monthlyTransactions.forEach((transaction) => {
      const date = transaction.transaction_date;
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(transaction);
    });
    return Object.entries(grouped).sort(
      ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
    );
  }, [monthlyTransactions]);

  const monthlyStats = useMemo(() => {
    const income = monthlyTransactions
      .filter((t) => t.transaction_type === "income")
      .reduce((sum, t) => sum + t.amount, 0);
    const expenses = monthlyTransactions
      .filter((t) => t.transaction_type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expenses, total: income - expenses };
  }, [monthlyTransactions]);

  const monthLabel = format(viewMonth, "MMMM yyyy");

  const handleDelete = async (tx: Transaction) => {
    try {
      const res = await fetch(`/api/transactions/${tx.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to delete");
      }
      onTransactionDeleted?.(tx.id);
      emitToast(
        "Transaction deleted",
        tx.merchant_name || undefined,
        "success"
      );
    } catch (error) {
      emitToast(
        error instanceof Error ? error.message : "Failed to delete",
        undefined,
        "error"
      );
    }
  };

  return (
    <div className="space-y-4">
      <ShaderBanner />
      <BalanceOverview transactions={transactions} />

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="border-border/60 bg-card rounded-2xl border p-3 shadow-sm"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => onMonthChange(subMonths(viewMonth, 1))}
            className="hover:bg-muted inline-flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors"
          >
            <ArrowLeft className="size-4" />
          </button>
          <p className="text-foreground text-sm font-semibold tracking-tight">
            {monthLabel}
          </p>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => onMonthChange(addMonths(viewMonth, 1))}
            className="hover:bg-muted inline-flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors"
          >
            <ArrowRight className="size-4" />
          </button>
        </div>

        <SlimBalanceCard
          income={monthlyStats.income}
          expenses={monthlyStats.expenses}
          total={monthlyStats.total}
        />
      </motion.div>

      {/* <div className="flex items-center justify-between"> */}
      {/* <h2 className="text-sm font-semibold tracking-tight text-foreground">
          Transactions
        </h2> */}
      {searchQuery ? (
        <p className="text-muted-foreground text-xs">
          Filtered by “{searchQuery}”
        </p>
      ) : null}
      {/* </div> */}

      {groupedTransactions.length === 0 ? (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: EASE_OUT }}
          className="border-border bg-card rounded-2xl border border-dashed px-6 py-10 text-center"
        >
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full">
            <CreditCard className="text-muted-foreground size-5" />
          </div>
          <h3 className="text-sm font-medium">No transactions</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Nothing for {monthLabel} yet.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-5">
          {groupedTransactions.map(([date, dayTransactions]) => {
            const transactionDate = parseISO(date);
            const today = isToday(transactionDate);
            const items: SwipeableListItem[] = dayTransactions.map((tx) => {
              const isIncome = tx.transaction_type === "income";
              return {
                id: tx.id,
                leftActions: [
                  {
                    id: "edit",
                    label: "Edit",
                    tone: "primary",
                    icon: <Pencil className="h-4 w-4" />,
                  },
                  {
                    id: "delete",
                    label: "Delete",
                    tone: "danger",
                    icon: <Trash2 className="h-4 w-4" />,
                  },
                ],
                content: (
                  <div className="flex w-full items-center gap-3">
                    <span
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-full",
                        isIncome
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                          : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                      )}
                    >
                      {isIncome ? (
                        <ArrowUpRight className="size-4" />
                      ) : (
                        <ArrowDownLeft className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {tx.merchant_name || tx.description || "Transaction"}
                      </p>
                      {tx.category ? (
                        <p className="text-muted-foreground truncate text-xs">
                          {tx.category}
                        </p>
                      ) : null}
                    </div>
                    <p
                      className={cn(
                        "font-mono-amount shrink-0 text-sm font-semibold",
                        isIncome
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-foreground"
                      )}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrency(tx.amount)}
                    </p>
                  </div>
                ),
              };
            });

            return (
              <section key={date} className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <span
                    className={cn(
                      "text-sm font-semibold tabular-nums",
                      today ? "text-primary" : "text-foreground"
                    )}
                  >
                    {format(transactionDate, "EEE, MMM d")}
                  </span>
                </div>
                <div className="space-y-1">
                  {items.map((item) => (
                    <SwipeableList
                      key={item.id}
                      items={[item]}
                      classNames={{
                        root: "",
                        item: "rounded-2xl overflow-hidden bg-transparent",
                        rail: "bg-muted",
                        surface:
                          "rounded-2xl border border-border bg-card shadow-none",
                      }}
                      onAction={({ action }) => {
                        if (action.id === "edit") {
                          const tx = dayTransactions.find(
                            (t) => t.id === item.id
                          );
                          if (tx) openEditTransaction(tx);
                        }
                        if (action.id === "delete") {
                          const tx = dayTransactions.find(
                            (t) => t.id === item.id
                          );
                          if (tx) void handleDelete(tx);
                        }
                      }}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
