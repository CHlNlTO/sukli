"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Upload,
  PenTool,
  Plus,
  Minus,
  Check,
  Loader2,
  X,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { TransactionType } from "@/types/database";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/animate-ui/base/popover";

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  action: () => void;
}

interface AddTransactionPopoverProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onTransactionAdded?: (transaction?: any) => void;
}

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

export function AddTransactionPopover({
  onTransactionAdded,
}: AddTransactionPopoverProps): React.JSX.Element {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"quick" | "manual">("quick");
  const [isLoading, setIsLoading] = useState<boolean>(false);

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

  const quickActions: QuickAction[] = [
    {
      id: "scan",
      title: "Scan Receipt",
      description: "Camera capture",
      icon: Camera,
      gradient: "from-blue-500 to-blue-600",
      action: () => {
        setIsOpen(false);
        router.push("/scan-receipt");
      },
    },
    {
      id: "upload",
      title: "Upload Image",
      description: "From gallery",
      icon: Upload,
      gradient: "from-green-500 to-green-600",
      action: () => {
        setIsOpen(false);
        router.push("/upload-receipt");
      },
    },
    {
      id: "manual",
      title: "Manual Entry",
      description: "Type details",
      icon: PenTool,
      gradient: "from-purple-500 to-purple-600",
      action: () => setActiveTab("manual"),
    },
  ];

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    const amount = parseFloat(formData.amount);
    if (!formData.amount || Number.isNaN(amount) || amount <= 0) {
      toast.error("Enter an amount greater than 0");
      return;
    }
    if (!formData.merchant_name.trim()) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          amount,
          is_ai_parsed: false,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error || "Failed to save transaction");
      }

      const created = await response.json();
      toast.success("Transaction saved successfully!");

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

      setIsOpen(false);
      setActiveTab("quick");
      onTransactionAdded?.(created);
    } catch (error) {
      console.error("Save transaction error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to save transaction"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleTypeChange = (type: TransactionType): void => {
    setFormData((prev) => ({
      ...prev,
      transaction_type: type,
      category: "", // Reset category when type changes
    }));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 25,
      },
    },
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <motion.button
            className={cn(
              "fixed z-50",
              "h-14 w-14 md:h-16 md:w-16",
              "bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400",
              "text-white",
              "rounded-full shadow-lg",
              "flex items-center justify-center",
              "border border-blue-600/20",
              "transition-all duration-200 ease-out",
              "hover:shadow-xl hover:shadow-blue-600/25",
              "active:scale-95",
              "focus:ring-4 focus:ring-blue-600/30 focus:outline-none",
              // Responsive positioning
              "right-4 bottom-20 md:right-8 md:bottom-6"
            )}
            whileHover={{
              scale: 1.05,
              boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)",
            }}
            whileTap={{ scale: 0.95 }}
            aria-label="Add new transaction"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 rounded-full">
              <div className="absolute inset-0 animate-[shimmer_2s_infinite] rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>

            {/* Icon */}
            <motion.div
              animate={{ rotate: isOpen ? 45 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <Plus className="h-6 w-6 md:h-7 md:w-7" />
            </motion.div>
          </motion.button>
        }
      />

      <PopoverContent
        className="border-border/40 w-80 p-0 shadow-xl"
        side="top"
        align="end"
        sideOffset={20}
        alignOffset={-10}
      >
        <div className="relative overflow-hidden rounded-lg bg-white">
          {/* Header */}
          <div className="border-border/30 flex items-center justify-between border-b p-4">
            <div className="flex items-center gap-2">
              <div className="from-primary/10 to-primary/5 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br">
                <Plus className="text-primary h-4 w-4" />
              </div>
              <h3 className="text-foreground font-semibold">Add Transaction</h3>
            </div>

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setIsOpen(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Tab Navigation */}
          <div className="border-border/20 flex border-b">
            <button
              onClick={() => setActiveTab("quick")}
              className={cn(
                "flex-1 px-4 py-3 text-sm font-medium transition-colors",
                "focus:ring-primary/30 focus:ring-2 focus:outline-none",
                activeTab === "quick"
                  ? "text-primary border-primary bg-primary/5 border-b-2"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              Quick Actions
            </button>
            <button
              onClick={() => setActiveTab("manual")}
              className={cn(
                "flex-1 px-4 py-3 text-sm font-medium transition-colors",
                "focus:ring-primary/30 focus:ring-2 focus:outline-none",
                activeTab === "manual"
                  ? "text-primary border-primary bg-primary/5 border-b-2"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              Manual Entry
            </button>
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            {activeTab === "quick" ? (
              <motion.div
                key="quick"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
                className="p-4"
              >
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-3"
                >
                  {quickActions.map((action) => (
                    <motion.button
                      key={action.id}
                      variants={itemVariants}
                      whileHover={{ scale: 1.02, x: 2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={action.action}
                      className={cn(
                        "group relative overflow-hidden",
                        "w-full rounded-xl p-3 text-left",
                        "from-card to-muted/20 bg-gradient-to-r",
                        "border-border/40 border",
                        "transition-all duration-200 ease-out",
                        "hover:border-border/60 hover:shadow-sm",
                        "focus:ring-primary/30 focus:ring-2 focus:outline-none"
                      )}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-lg",
                            "text-white shadow-sm",
                            `bg-gradient-to-br ${action.gradient}`,
                            "transition-shadow duration-200 group-hover:shadow-md"
                          )}
                        >
                          <action.icon className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-foreground text-sm font-medium">
                            {action.title}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            {action.description}
                          </p>
                        </div>
                      </div>

                      {/* Hover gradient */}
                      <div className="from-primary/5 to-primary/5 pointer-events-none absolute inset-0 bg-gradient-to-r via-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                    </motion.button>
                  ))}
                </motion.div>

                {/* Pro tip */}
                <div className="from-primary/5 via-primary/3 to-primary/5 border-primary/10 mt-4 rounded-lg border bg-gradient-to-r p-3">
                  <div className="flex items-start gap-2">
                    <Sparkles className="text-primary mt-0.5 h-4 w-4 flex-shrink-0" />
                    <div>
                      <p className="text-foreground text-xs font-medium">
                        Pro tip
                      </p>
                      <p className="text-muted-foreground mt-0.5 text-xs leading-relaxed">
                        <strong>Scan Receipt</strong> is fastest - AI extracts
                        all details automatically!
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="manual"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="p-4"
              >
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Transaction Type Toggle */}
                  <div>
                    <Label className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
                      Type
                    </Label>
                    <div className="bg-muted mt-2 grid grid-cols-2 gap-1 rounded-lg p-1">
                      <button
                        type="button"
                        onClick={() => handleTypeChange("expense")}
                        className={cn(
                          "flex items-center justify-center rounded-md px-3 py-2 text-xs font-medium transition-colors",
                          formData.transaction_type === "expense"
                            ? "bg-red-500 text-white shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Minus className="mr-1 h-3 w-3" />
                        Expense
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTypeChange("income")}
                        className={cn(
                          "flex items-center justify-center rounded-md px-3 py-2 text-xs font-medium transition-colors",
                          formData.transaction_type === "income"
                            ? "bg-green-500 text-white shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Plus className="mr-1 h-3 w-3" />
                        Income
                      </button>
                    </div>
                  </div>

                  {/* Amount & Currency */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <Label
                        htmlFor="amount"
                        className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
                      >
                        Amount *
                      </Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            amount: e.target.value,
                          }))
                        }
                        className="mt-1 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="currency"
                        className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
                      >
                        Currency
                      </Label>
                      <select
                        value={formData.currency}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            currency: e.target.value,
                          }))
                        }
                        className="border-input placeholder:text-muted-foreground focus-visible:ring-ring mt-1 flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {currencies.map((currency) => (
                          <option key={currency} value={currency}>
                            {currency}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Merchant */}
                  <div>
                    <Label
                      htmlFor="merchant"
                      className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
                    >
                      {formData.transaction_type === "income"
                        ? "Source *"
                        : "Merchant *"}
                    </Label>
                    <Input
                      id="merchant"
                      value={formData.merchant_name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          merchant_name: e.target.value,
                        }))
                      }
                      placeholder={
                        formData.transaction_type === "income"
                          ? "Income source"
                          : "Store or merchant"
                      }
                      className="mt-1 text-sm"
                      required
                    />
                  </div>

                  {/* Category & Date */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label
                        htmlFor="category"
                        className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
                      >
                        Category
                      </Label>
                      <select
                        value={formData.category}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            category: e.target.value,
                          }))
                        }
                        className="border-input placeholder:text-muted-foreground focus-visible:ring-ring mt-1 flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="">Select</option>
                        {categories[formData.transaction_type].map(
                          (category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div>
                      <Label
                        htmlFor="date"
                        className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
                      >
                        Date
                      </Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.transaction_date}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            transaction_date: e.target.value,
                          }))
                        }
                        className="mt-1 text-sm"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <Label
                      htmlFor="description"
                      className="text-muted-foreground text-xs font-medium tracking-wide uppercase"
                    >
                      Description
                    </Label>
                    <Input
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Brief description"
                      className="mt-1 text-sm"
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={
                      isLoading || !formData.amount || !formData.merchant_name
                    }
                    className={cn(
                      "mt-4 h-10 w-full",
                      formData.transaction_type === "income"
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-red-600 hover:bg-red-700"
                    )}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Save{" "}
                        {formData.transaction_type === "income"
                          ? "Income"
                          : "Expense"}
                      </>
                    )}
                  </Button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PopoverContent>
    </Popover>
  );
}
