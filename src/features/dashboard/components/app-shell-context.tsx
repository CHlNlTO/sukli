"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Transaction } from "@/types/database";

type AppShellContextValue = {
  addOpen: boolean;
  setAddOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  editingTransaction: Transaction | null;
  openAddTransaction: () => void;
  openEditTransaction: (tx: Transaction) => void;
  clearEditingTransaction: () => void;
};

const AppShellContext = createContext<AppShellContextValue | null>(null);

export function AppShellProvider({ children }: { children: ReactNode }) {
  const [addOpen, setAddOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  const openAddTransaction = useCallback(() => {
    setEditingTransaction(null);
    setAddOpen(true);
  }, []);

  const openEditTransaction = useCallback((tx: Transaction) => {
    setEditingTransaction(tx);
    setAddOpen(true);
  }, []);

  const clearEditingTransaction = useCallback(() => {
    setEditingTransaction(null);
  }, []);

  const handleSetAddOpen = useCallback((open: boolean) => {
    setAddOpen(open);
    if (!open) setEditingTransaction(null);
  }, []);

  const value = useMemo(
    () => ({
      addOpen,
      setAddOpen: handleSetAddOpen,
      searchOpen,
      setSearchOpen,
      searchQuery,
      setSearchQuery,
      editingTransaction,
      openAddTransaction,
      openEditTransaction,
      clearEditingTransaction,
    }),
    [
      addOpen,
      handleSetAddOpen,
      searchOpen,
      searchQuery,
      editingTransaction,
      openAddTransaction,
      openEditTransaction,
      clearEditingTransaction,
    ]
  );

  return (
    <AppShellContext.Provider value={value}>
      {children}
    </AppShellContext.Provider>
  );
}

export function useAppShell() {
  const ctx = useContext(AppShellContext);
  if (!ctx) {
    throw new Error("useAppShell must be used within AppShellProvider");
  }
  return ctx;
}
