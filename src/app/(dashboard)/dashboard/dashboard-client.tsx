"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MonthlyCalendarTransactions } from "@/features/dashboard/components/monthly-calendar-transactions";
import type { Transaction } from "@/types/database";

interface DashboardClientProps {
  initialTransactions: Transaction[];
}

function mergeById(prev: Transaction[], next: Transaction[]): Transaction[] {
  const map = new Map<string, Transaction>();
  for (const tx of prev) map.set(tx.id, tx);
  for (const tx of next) map.set(tx.id, tx);
  return [...map.values()].sort(
    (a, b) =>
      new Date(b.transaction_date).getTime() -
      new Date(a.transaction_date).getTime()
  );
}

export function DashboardClient({
  initialTransactions,
}: DashboardClientProps): React.JSX.Element {
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);
  const [viewMonth, setViewMonth] = useState(() => new Date());

  const handleMonthChange = useCallback((next: Date) => {
    setViewMonth(next);
  }, []);

  const handleTransactionAdded = useCallback((created?: Transaction) => {
    if (created?.id) {
      setTransactions((prev) => mergeById(prev, [created]));
    }
  }, []);

  useEffect(() => {
    const onAdded = (e: Event) => {
      const detail = (e as CustomEvent<Transaction>).detail;
      handleTransactionAdded(detail);
    };
    window.addEventListener("sukli:transaction-added", onAdded);
    return () => window.removeEventListener("sukli:transaction-added", onAdded);
  }, [handleTransactionAdded]);

  return (
    <MonthlyCalendarTransactions
      transactions={transactions}
      viewMonth={viewMonth}
      onMonthChange={handleMonthChange}
      onTransactionDeleted={(id) =>
        setTransactions((prev) => prev.filter((t) => t.id !== id))
      }
      onTransactionUpdated={(tx) =>
        setTransactions((prev) => mergeById(prev, [tx]))
      }
    />
  );
}

export function notifyTransactionAdded(tx: Transaction) {
  window.dispatchEvent(
    new CustomEvent("sukli:transaction-added", { detail: tx })
  );
}
