"use client";

import { AppShellProvider } from "./app-shell-context";
import { AppDock } from "./app-dock";
import { AddTransactionSheet } from "./add-transaction-sheet";
import {
  AnimatedToastStack,
  useAnimatedToastStack,
} from "@/components/motion/animated-toast-stack";
import { createContext, useContext, useEffect, type ReactNode } from "react";

type AppToastApi = {
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
};

const AppToastContext = createContext<AppToastApi | null>(null);

export function useAppToast() {
  const ctx = useContext(AppToastContext);
  if (!ctx) {
    throw new Error("useAppToast must be used within DashboardShell");
  }
  return ctx;
}

function ToastBridge({ children }: { children: ReactNode }) {
  const { toasts, showToast, dismissToast } = useAnimatedToastStack({
    limit: 4,
  });

  const api: AppToastApi = {
    success: (title, description) =>
      showToast({ title, description, status: "success" }),
    error: (title, description) =>
      showToast({ title, description, status: "error" }),
  };

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          title: string;
          description?: string;
          status?: "success" | "error" | "info";
        }>
      ).detail;
      if (!detail?.title) return;
      showToast({
        title: detail.title,
        description: detail.description,
        status: detail.status ?? "info",
      });
    };
    window.addEventListener("sukli:toast", onToast);
    return () => window.removeEventListener("sukli:toast", onToast);
  }, [showToast]);

  return (
    <AppToastContext.Provider value={api}>
      {children}
      <AnimatedToastStack
        toasts={toasts}
        onDismiss={dismissToast}
        position="bottom-right"
        fixed
        className="mb-24"
      />
    </AppToastContext.Provider>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <AppShellProvider>
      <ToastBridge>
        <div className="bg-background min-h-screen">
          <div className="mx-auto w-full max-w-2xl">
            <main className="px-4 pt-5 pb-28 sm:px-5">{children}</main>
          </div>
          <AppDock />
          <AddTransactionSheet />
        </div>
      </ToastBridge>
    </AppShellProvider>
  );
}
