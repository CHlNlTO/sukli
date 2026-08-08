"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  CommandPalette,
  type CommandItem,
} from "@/components/motion/command-palette";
import { useAppShell } from "./app-shell-context";
import type { Transaction } from "@/types/database";

type SearchableTx = Pick<
  Transaction,
  | "id"
  | "merchant_name"
  | "category"
  | "description"
  | "amount"
  | "transaction_type"
  | "currency"
>;

export function AppSearchPalette({
  transactions,
}: {
  transactions: SearchableTx[];
}) {
  const router = useRouter();
  const { searchOpen, setSearchOpen, setSearchQuery, openAddTransaction } =
    useAppShell();

  const items = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      {
        id: "action-add",
        label: "Add transaction",
        group: "Actions",
        keywords: ["new", "create", "expense", "income"],
        onSelect: () => {
          setSearchOpen(false);
          openAddTransaction();
        },
      },
      {
        id: "action-stats",
        label: "Go to Stats",
        group: "Actions",
        keywords: ["analytics", "charts"],
        onSelect: () => {
          setSearchOpen(false);
          router.push("/stats");
        },
      },
      {
        id: "action-settings",
        label: "Go to Settings",
        group: "Actions",
        keywords: ["preferences", "theme", "currency"],
        onSelect: () => {
          setSearchOpen(false);
          router.push("/settings");
        },
      },
    ];

    const txItems: CommandItem[] = transactions.slice(0, 40).map((tx) => {
      const title = tx.merchant_name || tx.description || "Transaction";
      const hint = [
        tx.category,
        `${tx.transaction_type === "income" ? "+" : "-"}${tx.currency} ${tx.amount.toFixed(2)}`,
      ]
        .filter(Boolean)
        .join(" · ");
      return {
        id: `tx-${tx.id}`,
        label: title,
        group: "Transactions",
        hint,
        keywords: [tx.merchant_name, tx.category, tx.description].filter(
          Boolean
        ) as string[],
        onSelect: () => {
          setSearchOpen(false);
          setSearchQuery(title);
          router.push(`/dashboard?q=${encodeURIComponent(title)}`);
        },
      };
    });

    return [...actions, ...txItems];
  }, [transactions, router, openAddTransaction, setSearchOpen, setSearchQuery]);

  return (
    <CommandPalette
      open={searchOpen}
      onOpenChange={setSearchOpen}
      items={items}
      placeholder="Search transactions…"
      emptyMessage="No matches"
    />
  );
}
