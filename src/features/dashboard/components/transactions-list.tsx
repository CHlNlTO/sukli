"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Car,
  Utensils,
  Home,
  CreditCard,
  MoreHorizontal,
  Briefcase,
  TrendingUp,
  Gift,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Transaction } from "@/types/database";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TransactionsListProps {
  transactions: Transaction[];
}

interface GroupedTransactions {
  [date: string]: Transaction[];
}

interface CategoryIconMapping {
  [key: string]: React.ComponentType<{ className?: string }>;
}

export function TransactionsList({
  transactions,
}: TransactionsListProps): React.JSX.Element {
  const getCategoryIcon = (
    category?: string,
    transactionType?: string
  ): React.ComponentType<{ className?: string }> => {
    if (transactionType === "income") {
      const incomeIcons: CategoryIconMapping = {
        salary: Briefcase,
        business: Briefcase,
        investment: TrendingUp,
        freelance: TrendingUp,
        gift: Gift,
        refund: Gift,
      };
      return incomeIcons[category?.toLowerCase() || ""] || TrendingUp;
    }

    // Expense icons
    const expenseIcons: CategoryIconMapping = {
      food: Utensils,
      restaurant: Utensils,
      shopping: ShoppingBag,
      retail: ShoppingBag,
      transportation: Car,
      car: Car,
      utilities: Home,
      home: Home,
      subscription: CreditCard,
      transfer: CreditCard,
    };

    return expenseIcons[category?.toLowerCase() || ""] || MoreHorizontal;
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.abs(amount));
  };

  const formatDate = (dateString: string): string => {
    const date = parseISO(dateString);
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MMM dd");
  };

  const groupTransactionsByDate = (
    transactions: Transaction[]
  ): [string, Transaction[]][] => {
    const grouped: GroupedTransactions = transactions.reduce(
      (acc, transaction) => {
        const date = transaction.transaction_date;
        if (!acc[date]) {
          acc[date] = [];
        }
        acc[date].push(transaction);
        return acc;
      },
      {} as GroupedTransactions
    );

    return Object.entries(grouped).sort(
      ([a], [b]) => new Date(b).getTime() - new Date(a).getTime()
    );
  };

  const groupedTransactions = groupTransactionsByDate(
    transactions.slice(0, 10)
  );

  if (transactions.length === 0) {
    return (
      <Card variant="glass" className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">
              Recent Transactions
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="py-12 text-center"
          >
            <motion.div
              className="from-muted to-muted/60 mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ duration: 0.2 }}
            >
              <CreditCard className="text-muted-foreground h-8 w-8" />
            </motion.div>
            <h3 className="text-foreground mb-2 text-lg font-semibold">
              No transactions yet
            </h3>
            <p className="text-muted-foreground mx-auto mb-6 max-w-sm text-sm leading-relaxed">
              Start by adding your first transaction. Take a photo of your
              receipt or add manually.
            </p>
            <Button variant="outline" size="sm">
              Add Transaction
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    );
  }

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
    hidden: { opacity: 0, x: -20, scale: 0.95 },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 24,
      },
    },
  };

  return (
    <Card variant="glass" className="overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            Recent Transactions
            <Badge variant="secondary" size="sm">
              {transactions.length}
            </Badge>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary/80"
          >
            View all
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent spacing="sm">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-1"
        >
          <AnimatePresence>
            {groupedTransactions.map(([date, dayTransactions], dateIndex) => (
              <motion.div key={date} className="space-y-1">
                {/* Date Header */}
                {dateIndex === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border-border/30 border-b px-2 py-3"
                  >
                    <p className="text-muted-foreground text-sm font-medium">
                      {formatDate(date)}
                    </p>
                  </motion.div>
                )}

                {/* Transactions for this date */}
                {dayTransactions.map((transaction, index) => {
                  const Icon = getCategoryIcon(
                    transaction.category,
                    transaction.transaction_type
                  );
                  const isIncome = transaction.transaction_type === "income";

                  return (
                    <motion.div
                      key={transaction.id}
                      variants={itemVariants}
                      whileHover={{
                        scale: 1.01,
                        x: 4,
                        transition: { duration: 0.2 },
                      }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "group relative",
                        "flex items-center justify-between",
                        "rounded-xl p-4",
                        "bg-card/40 hover:bg-card/80",
                        "hover:border-border/40 border border-transparent",
                        "transition-all duration-200 ease-out",
                        "cursor-pointer"
                      )}
                    >
                      {/* Left side - Icon and details */}
                      <div className="flex min-w-0 flex-1 items-center space-x-4">
                        {/* Icon with gradient background */}
                        <motion.div
                          className={cn(
                            "relative flex-shrink-0",
                            "h-11 w-11 rounded-xl",
                            "flex items-center justify-center",
                            "shadow-sm",
                            isIncome
                              ? "bg-gradient-to-br from-green-50 to-green-100/60 dark:from-green-950/30 dark:to-green-900/20"
                              : "from-muted to-muted/60 bg-gradient-to-br",
                            "transition-shadow duration-200 group-hover:shadow-md"
                          )}
                          whileHover={{ scale: 1.1, rotate: 5 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Icon
                            className={cn(
                              "h-5 w-5",
                              isIncome
                                ? "text-green-600 dark:text-green-400"
                                : "text-muted-foreground"
                            )}
                          />

                          {/* Subtle glow for income */}
                          {isIncome && (
                            <div className="absolute -inset-1 -z-10 rounded-xl bg-green-500/20 opacity-0 blur-sm transition-opacity duration-300 group-hover:opacity-100" />
                          )}
                        </motion.div>

                        {/* Transaction details */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-foreground truncate text-sm leading-none font-medium">
                              {transaction.merchant_name ||
                                transaction.description ||
                                "Transaction"}
                            </p>

                            {/* AI badge */}
                            {transaction.is_ai_parsed && (
                              <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                              >
                                <Badge
                                  variant="premium"
                                  size="sm"
                                  leftIcon={<Sparkles className="h-3 w-3" />}
                                >
                                  AI
                                </Badge>
                              </motion.div>
                            )}
                          </div>

                          {/* Category and metadata */}
                          <div className="flex items-center gap-2">
                            {transaction.category && (
                              <Badge variant="outline" size="sm">
                                {transaction.category}
                              </Badge>
                            )}
                            <span className="text-muted-foreground text-xs">
                              {format(
                                parseISO(transaction.transaction_date),
                                "h:mm a"
                              )}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right side - Amount */}
                      <div className="flex-shrink-0 text-right">
                        <motion.p
                          className={cn(
                            "text-base font-semibold",
                            isIncome
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          )}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 }}
                        >
                          {isIncome ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </motion.p>

                        {/* Currency */}
                        <p className="text-muted-foreground mt-0.5 text-xs">
                          {transaction.currency}
                        </p>
                      </div>

                      {/* Hover indicator */}
                      <motion.div
                        className="absolute top-1/2 right-2 -translate-y-1/2 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                        initial={false}
                      >
                        <ArrowRight className="text-muted-foreground h-4 w-4" />
                      </motion.div>

                      {/* Gradient border on hover */}
                      <div className="from-primary/10 to-primary/10 pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r via-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </motion.div>
                  );
                })}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Show more button if there are more transactions */}
        {transactions.length > 10 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="border-border/30 border-t pt-4"
          >
            <Button variant="ghost" fullWidth className="group">
              View {transactions.length - 10} more transactions
              <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Button>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
