"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, PenTool, Upload } from "lucide-react";
import { BottomSheet } from "@/components/motion/bottom-sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/motion/tabs";
import { StatefulButton } from "@/components/motion/button";
import { Input } from "@/components/motion/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/motion/select";
import { SharedLayoutBg } from "@/components/motion/shared-layout-bg";
import { cn } from "@/lib/utils";
import { TransactionType, type Transaction } from "@/types/database";
import { useAppShell } from "./app-shell-context";

const categories = {
  income: [
    "Salary",
    "Freelance",
    "Investment",
    "Business",
    "Gift",
    "Refund",
    "Other",
  ],
  expense: [
    "Food",
    "Transportation",
    "Shopping",
    "Utilities",
    "Entertainment",
    "Healthcare",
    "Education",
    "Subscription",
    "Transfer",
    "Other",
  ],
};

const currencies = ["PHP", "USD", "EUR", "JPY", "GBP"];

type CreatedTx = Record<string, unknown>;

function emitToast(
  title: string,
  description?: string,
  status: "success" | "error" | "info" = "info"
) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("sukli:toast", {
      detail: { title, description, status },
    })
  );
}

interface AddTransactionSheetProps {
  onTransactionAdded?: (transaction?: CreatedTx) => void;
}

function ManualForm({
  onSuccess,
  onClose,
  editing,
}: {
  onSuccess?: (tx: CreatedTx) => void;
  onClose: () => void;
  editing: Transaction | null;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    amount: "",
    currency: "PHP",
    transaction_type: "expense" as TransactionType,
    merchant_name: "",
    category: "",
    transaction_date: new Date().toISOString().split("T")[0],
    description: "",
    notes: "",
  });

  useEffect(() => {
    if (editing) {
      setFormData({
        amount: String(editing.amount ?? ""),
        currency: editing.currency || "PHP",
        transaction_type: editing.transaction_type,
        merchant_name: editing.merchant_name || "",
        category: editing.category || "",
        transaction_date:
          editing.transaction_date || new Date().toISOString().split("T")[0],
        description: editing.description || "",
        notes: editing.notes || "",
      });
      return;
    }
    setFormData({
      amount: "",
      currency: "PHP",
      transaction_type: "expense",
      merchant_name: "",
      category: "",
      transaction_date: new Date().toISOString().split("T")[0],
      description: "",
      notes: "",
    });
  }, [editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    if (!formData.amount || Number.isNaN(amount) || amount <= 0) {
      emitToast("Enter an amount greater than 0", undefined, "error");
      return;
    }
    if (!formData.merchant_name.trim()) {
      emitToast("Merchant is required", undefined, "error");
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        amount,
        is_ai_parsed: editing?.is_ai_parsed ?? false,
      };

      const response = await fetch(
        editing ? `/api/transactions/${editing.id}` : "/api/transactions",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(body?.error || "Failed to save transaction");
      }

      const saved = await response.json();
      emitToast(
        editing ? "Transaction updated" : "Transaction saved",
        typeof saved?.merchant_name === "string"
          ? saved.merchant_name
          : undefined,
        "success"
      );
      onSuccess?.(saved);
      onClose();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to save transaction";
      emitToast(message, undefined, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <p className="text-muted-foreground mb-1.5 px-1 text-xs font-medium">
          Type
        </p>
        <div className="bg-muted grid grid-cols-2 gap-1 rounded-full p-1">
          {(["expense", "income"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  transaction_type: type,
                  category: "",
                }))
              }
              className={cn(
                "rounded-full py-2 text-sm font-medium transition-colors",
                formData.transaction_type === type
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {type === "expense" ? "Expense" : "Income"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_110px] gap-2.5">
        <Input
          label="Amount"
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          value={formData.amount}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, amount: value }))
          }
          placeholder="0.00"
        />
        <div className="space-y-1.5">
          <p className="text-foreground px-1 text-sm font-medium">Currency</p>
          <Select
            value={formData.currency}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, currency: value }))
            }
          >
            <SelectTrigger className="h-11 rounded-full">
              <SelectValue placeholder="PHP" />
            </SelectTrigger>
            <SelectContent>
              {currencies.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Input
        label="Merchant"
        name="merchant_name"
        autoComplete="organization"
        value={formData.merchant_name}
        onChange={(value) =>
          setFormData((prev) => ({ ...prev, merchant_name: value }))
        }
        placeholder="Store or merchant…"
      />

      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1.5">
          <p className="text-foreground px-1 text-sm font-medium">Category</p>
          <Select
            value={formData.category || undefined}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, category: value }))
            }
          >
            <SelectTrigger className="h-11 rounded-full">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {categories[formData.transaction_type].map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Input
          label="Date"
          type="date"
          name="transaction_date"
          value={formData.transaction_date}
          onChange={(value) =>
            setFormData((prev) => ({ ...prev, transaction_date: value }))
          }
        />
      </div>

      <Input
        label="Description"
        name="description"
        value={formData.description}
        onChange={(value) =>
          setFormData((prev) => ({ ...prev, description: value }))
        }
        placeholder="Brief description…"
      />

      <StatefulButton
        type="submit"
        state={isLoading ? "loading" : "idle"}
        loadingText={editing ? "Updating…" : "Saving…"}
        className="w-full"
      >
        {editing
          ? "Update transaction"
          : formData.transaction_type === "expense"
            ? "Save expense"
            : "Save income"}
      </StatefulButton>
    </form>
  );
}

function SheetBody({
  onClose,
  onSuccess,
  editing,
}: {
  onClose: () => void;
  onSuccess?: (tx: CreatedTx) => void;
  editing: Transaction | null;
}) {
  const router = useRouter();
  const [tab, setTab] = useState(editing ? "manual" : "quick");

  useEffect(() => {
    setTab(editing ? "manual" : "quick");
  }, [editing]);

  if (editing) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground text-sm">
          Update the details and save.
        </p>
        <ManualForm onClose={onClose} onSuccess={onSuccess} editing={editing} />
      </div>
    );
  }

  const quickActions = [
    {
      id: "scan",
      title: "Scan receipt",
      description: "Camera capture with AI",
      icon: Camera,
      href: "/scan-receipt",
    },
    {
      id: "upload",
      title: "Upload image",
      description: "Pick from gallery",
      icon: Upload,
      href: "/upload-receipt",
    },
    {
      id: "manual",
      title: "Manual entry",
      description: "Type the details",
      icon: PenTool,
      action: () => setTab("manual"),
    },
  ];

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground text-sm">
        Quick actions or enter details yourself.
      </p>

      <Tabs value={tab} onValueChange={setTab} variant="pill">
        <TabsList className="w-full">
          <TabsTrigger value="quick" className="flex-1">
            Quick actions
          </TabsTrigger>
          <TabsTrigger value="manual" className="flex-1">
            Manual entry
          </TabsTrigger>
        </TabsList>
        <TabsContent value="quick" className="mt-3">
          <SharedLayoutBg
            as="div"
            className="space-y-1.5"
            pillClassName="rounded-2xl bg-muted/80"
            inset={0}
          >
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => {
                    if (action.href) {
                      onClose();
                      router.push(action.href);
                    } else {
                      action.action?.();
                    }
                  }}
                  className="border-border/60 bg-card/80 relative z-10 flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left"
                >
                  <span className="border-border bg-muted text-foreground flex size-9 items-center justify-center rounded-xl border">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium">
                      {action.title}
                    </span>
                    <span className="text-muted-foreground block text-xs">
                      {action.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </SharedLayoutBg>
        </TabsContent>
        <TabsContent value="manual" className="mt-3">
          <ManualForm onClose={onClose} onSuccess={onSuccess} editing={null} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function AddTransactionSheet({
  onTransactionAdded,
}: AddTransactionSheetProps) {
  const { addOpen, setAddOpen, editingTransaction } = useAppShell();

  const handleSuccess = (tx: CreatedTx) => {
    onTransactionAdded?.(tx);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sukli:transaction-added", { detail: tx })
      );
    }
  };

  return (
    <BottomSheet
      open={addOpen}
      onOpenChange={setAddOpen}
      snapPoints={[0.92]}
      title={editingTransaction ? "Edit transaction" : "Add transaction"}
      className="bg-card"
    >
      <SheetBody
        onClose={() => setAddOpen(false)}
        onSuccess={handleSuccess}
        editing={editingTransaction}
      />
    </BottomSheet>
  );
}

export function AddTransactionPopover(props: AddTransactionSheetProps) {
  return <AddTransactionSheet {...props} />;
}
