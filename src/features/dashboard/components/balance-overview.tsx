"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { WalletCard } from "@/components/motion/wallet-card";
import { useAppShell } from "./app-shell-context";
import type { Transaction } from "@/types/database";

const WALLET_ACCOUNTS = [
  { id: "cash", name: "Cash", address: "PHP · Wallet" },
  { id: "gcash", name: "GCash", address: "E-wallet" },
  { id: "maya", name: "Maya", address: "E-wallet" },
  { id: "bank", name: "Bank", address: "Savings" },
];

export function BalanceOverview({
  transactions,
}: {
  transactions: Transaction[];
}) {
  const router = useRouter();
  const { openAddTransaction } = useAppShell();

  // All-time running balance (income − expenses across every transaction).
  const balance = useMemo(() => {
    let income = 0;
    let expenses = 0;
    for (const t of transactions) {
      if (t.transaction_type === "income") income += t.amount;
      else if (t.transaction_type === "expense") expenses += t.amount;
    }
    return income - expenses;
  }, [transactions]);

  return (
    <WalletCard
      className="border-border bg-card w-full max-w-none overflow-visible rounded-[1.75rem] shadow-sm"
      accounts={WALLET_ACCOUNTS}
      balance={balance}
      balancePrefix="₱"
      onSend={() => openAddTransaction()}
      onDeposit={() => router.push("/scan-receipt")}
      onSwap={() => router.push("/upload-receipt")}
      onBuy={() => router.push("/stats")}
    />
  );
}
