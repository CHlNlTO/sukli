"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Minus,
  Check,
  Loader2,
  X,
  Upload,
  Calendar as CalendarIcon,
  ChevronDown,
  Eye,
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { TransactionType } from "@/types/database";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useFileUpload } from "@/features/file-upload/hooks/use-file-upload";
import { ParsedReceiptCard } from "@/features/transactions/components/parsed-receipt-card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/animate-ui/base/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/animate-ui/radix/dropdown-menu";

interface PremiumAddTransactionPopoverProps {
  onTransactionAdded?: () => void;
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

export function PremiumAddTransactionPopover({
  onTransactionAdded,
}: PremiumAddTransactionPopoverProps): React.JSX.Element {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState<boolean>(false);
  const [showReceiptPreview, setShowReceiptPreview] = useState<boolean>(false);

  const {
    uploadedImages,
    isUploading,
    uploadFiles,
    removeImage,
    saveTransaction,
  } = useFileUpload();

  const [formData, setFormData] = useState({
    amount: "",
    currency: "PHP",
    transaction_type: "expense" as TransactionType,
    merchant_name: "",
    category: "",
    transaction_date: new Date(),
    description: "",
  });

  // Auto-populate form when AI parsing completes
  useEffect(() => {
    if (uploadedImages.length > 0) {
      const latestImage = uploadedImages[uploadedImages.length - 1];
      if (latestImage.status === "completed" && latestImage.parsed_data) {
        const parsedData = latestImage.parsed_data;
        setFormData((prev) => ({
          ...prev,
          amount: parsedData.amount?.toString() || prev.amount,
          currency: parsedData.currency || prev.currency,
          transaction_type:
            parsedData.transaction_type || prev.transaction_type,
          merchant_name: parsedData.merchant_name || prev.merchant_name,
          category: parsedData.category || prev.category,
          transaction_date: parsedData.transaction_date
            ? new Date(parsedData.transaction_date)
            : prev.transaction_date,
          description: parsedData.description || prev.description,
        }));
        toast.success("Form auto-filled from receipt!");
      }
    }
  }, [uploadedImages]);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();

    if (!formData.amount || !formData.merchant_name) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsLoading(true);

    try {
      const imageUrl =
        uploadedImages.length > 0 ? uploadedImages[0].image_url : undefined;

      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          amount: parseFloat(formData.amount),
          transaction_date: format(formData.transaction_date, "yyyy-MM-dd"),
          image_url: imageUrl,
          is_ai_parsed: uploadedImages.length > 0,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save transaction");
      }

      toast.success("Transaction saved successfully!");

      // Reset form and clear uploaded images
      setFormData({
        amount: "",
        currency: "PHP",
        transaction_type: "expense",
        merchant_name: "",
        category: "",
        transaction_date: new Date(),
        description: "",
      });

      // Clear uploaded images
      uploadedImages.forEach((image) => removeImage(image.id));

      setIsOpen(false);
      setShowReceiptPreview(false);

      // Trigger refresh
      onTransactionAdded?.();
    } catch (error) {
      console.error("Save transaction error:", error);
      toast.error("Failed to save transaction");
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

  const handleFileSelect = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      uploadFiles(files);
      toast.success("Processing receipt...");
    }
  };

  const triggerFileUpload = (): void => {
    fileInputRef.current?.click();
  };

  const currentImage =
    uploadedImages.length > 0
      ? uploadedImages[uploadedImages.length - 1]
      : null;

  return (
    <>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          render={
            <motion.button
              className={cn(
                "fixed z-50",
                "h-14 w-14 md:h-16 md:w-16",
                "from-primary via-primary/95 to-primary/90 bg-gradient-to-br",
                "text-primary-foreground",
                "rounded-full shadow-lg",
                "flex items-center justify-center",
                "border-primary/20 border",
                "transition-all duration-200 ease-out",
                "hover:shadow-primary/25 hover:shadow-xl",
                "focus:ring-primary/30 focus:ring-4 focus:outline-none",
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
                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] rounded-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>

              {/* Icon */}
              <motion.div
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <Plus className="h-6 w-6 md:h-7 md:w-7" />
              </motion.div>

              {/* Pulse indicator */}
              <div className="border-primary/30 absolute inset-0 animate-ping rounded-full border-2" />
            </motion.button>
          }
        />

        <PopoverContent
          className="border-border/40 bg-card w-80 p-0 shadow-xl"
          side="top"
          align="end"
          sideOffset={20}
          alignOffset={-10}
        >
          <div className="bg-card relative overflow-hidden rounded-lg">
            {/* Compact Header */}
            <div className="border-border/30 flex items-center justify-between border-b p-4">
              <div className="flex items-center gap-2">
                <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-lg">
                  <Plus className="text-primary h-4 w-4" />
                </div>
                <h3 className="text-foreground font-semibold">
                  Add Transaction
                </h3>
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

            {/* Form Content */}
            <div className="p-4">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Transaction Type Toggle */}
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-xs font-medium">
                    Type
                  </Label>
                  <div className="bg-muted/50 grid grid-cols-2 gap-1 rounded-lg p-1">
                    <motion.button
                      type="button"
                      onClick={() => handleTypeChange("expense")}
                      className={cn(
                        "flex items-center justify-center rounded-md px-3 py-2 text-xs font-medium transition-all duration-200",
                        formData.transaction_type === "expense"
                          ? "bg-red-500 text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <Minus className="mr-1 h-3 w-3" />
                      Expense
                    </motion.button>
                    <motion.button
                      type="button"
                      onClick={() => handleTypeChange("income")}
                      className={cn(
                        "flex items-center justify-center rounded-md px-3 py-2 text-xs font-medium transition-all duration-200",
                        formData.transaction_type === "income"
                          ? "bg-green-500 text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <Plus className="mr-1 h-3 w-3" />
                      Income
                    </motion.button>
                  </div>
                </div>

                {/* Amount & Currency Group */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2 space-y-2">
                    <Label className="text-muted-foreground text-xs font-medium">
                      Amount
                    </Label>
                    <Input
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
                      className="h-9 text-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs font-medium">
                      Currency
                    </Label>
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-9 w-full justify-between text-xs"
                        >
                          {formData.currency}
                          <ChevronDown className="h-3 w-3 opacity-50" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-16">
                        {currencies.map((currency) => (
                          <DropdownMenuItem
                            key={currency}
                            onClick={() =>
                              setFormData((prev) => ({ ...prev, currency }))
                            }
                            className="text-xs"
                          >
                            {currency}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                {/* Merchant & Description Group */}
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs font-medium">
                      {formData.transaction_type === "income"
                        ? "Source"
                        : "Merchant"}
                    </Label>
                    <Input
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
                          : "Store name"
                      }
                      className="h-9 text-sm"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs font-medium">
                      Description
                    </Label>
                    <Input
                      value={formData.description}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          description: e.target.value,
                        }))
                      }
                      placeholder="Brief description"
                      className="h-9 text-sm"
                    />
                  </div>
                </div>

                {/* Category & Date Group */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs font-medium">
                      Category
                    </Label>
                    <DropdownMenu modal={false}>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          className="h-9 w-full justify-between text-xs"
                        >
                          {formData.category || "Select"}
                          <ChevronDown className="h-3 w-3 opacity-50" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-32">
                        {categories[formData.transaction_type].map(
                          (category) => (
                            <DropdownMenuItem
                              key={category}
                              onClick={() =>
                                setFormData((prev) => ({ ...prev, category }))
                              }
                              className="text-xs"
                            >
                              {category}
                            </DropdownMenuItem>
                          )
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-muted-foreground text-xs font-medium">
                      Date
                    </Label>
                    <Popover
                      open={isDatePickerOpen}
                      onOpenChange={setIsDatePickerOpen}
                    >
                      <PopoverTrigger>
                        <Button
                          variant="outline"
                          className="h-9 w-full justify-start text-xs font-normal"
                        >
                          <CalendarIcon className="mr-1 h-3 w-3" />
                          {format(formData.transaction_date, "MMM dd")}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={formData.transaction_date}
                          onSelect={(date) => {
                            if (date) {
                              setFormData((prev) => ({
                                ...prev,
                                transaction_date: date,
                              }));
                              setIsDatePickerOpen(false);
                            }
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                {/* Receipt preview indicator */}
                {currentImage && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "rounded-lg border p-3",
                      currentImage.status === "completed"
                        ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/30"
                        : currentImage.status === "parsing"
                          ? "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/30"
                          : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/30"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {currentImage.status === "parsing" ? (
                          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                        ) : currentImage.status === "completed" ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <X className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-xs font-medium">
                          {currentImage.status === "parsing"
                            ? "Processing receipt..."
                            : currentImage.status === "completed"
                              ? "Receipt processed"
                              : "Processing failed"}
                        </span>
                      </div>

                      {currentImage.status === "completed" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowReceiptPreview(true)}
                          className="h-6 px-2 text-xs"
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          View
                        </Button>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Action Buttons */}
                <div className="space-y-2 pt-1">
                  {/* Save Button */}
                  <Button
                    type="submit"
                    disabled={
                      isLoading || !formData.amount || !formData.merchant_name
                    }
                    className={cn(
                      "h-10 w-full font-medium",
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

                  {/* Upload Photo Button */}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={triggerFileUpload}
                    disabled={isUploading}
                    className="h-9 w-full border-dashed text-xs"
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-3 w-3" />
                        {currentImage ? "Change Photo" : "Upload Receipt"}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Receipt Preview Modal */}
      {showReceiptPreview && currentImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card max-h-[80vh] w-full max-w-md overflow-hidden rounded-lg p-4">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">Receipt Preview</h3>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowReceiptPreview(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto">
              <ParsedReceiptCard
                image={currentImage}
                onSave={(imageId, data) => {
                  // Update form data with edited values
                  setFormData((prev) => ({
                    ...prev,
                    amount: data.amount?.toString() || prev.amount,
                    currency: data.currency || prev.currency,
                    transaction_type:
                      data.transaction_type || prev.transaction_type,
                    merchant_name: data.merchant_name || prev.merchant_name,
                    category: data.category || prev.category,
                    transaction_date: data.transaction_date
                      ? new Date(data.transaction_date)
                      : prev.transaction_date,
                    description: data.description || prev.description,
                  }));
                  setShowReceiptPreview(false);
                  toast.success("Form updated with your changes!");
                }}
                onDiscard={(imageId) => {
                  removeImage(imageId);
                  setShowReceiptPreview(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
