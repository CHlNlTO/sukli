"use client";

import React, { useState } from "react";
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
  Sparkles,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { Transaction } from "@/types/database";
import {
  format,
  isToday,
  isYesterday,
  parseISO,
  isSameDay,
  startOfDay,
} from "date-fns";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  MiniCalendar,
  MiniCalendarDay,
  MiniCalendarDays,
  MiniCalendarNavigation,
} from "@/components/ui/kibo-ui/mini-calendar";

interface DateGroupedTransactionsProps {
  transactions: Transaction[];
}

interface GroupedTransactions {
  [date: string]: Transaction[];
}

interface CategoryIconMapping {
  [key: string]: React.ComponentType<{ className?: string }>;
}

export function DateGroupedTransactions({
  transactions,
}: DateGroupedTransactionsProps): React.JSX.Element {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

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

  const formatDateHeader = (dateString: string): string => {
    const date = parseISO(dateString);
    if (isToday(date)) return "Today";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "EEEE, MMM d");
  };

  const formatTime = (dateString: string): string => {
    return format(parseISO(dateString), "h:mm a");
  };

  // Filter transactions for the selected date
  const getTransactionsForDate = (date: Date): Transaction[] => {
    return transactions.filter((transaction) => {
      const transactionDate = parseISO(transaction.transaction_date);
      return isSameDay(transactionDate, date);
    });
  };

  // Get transactions for selected date
  const selectedDateTransactions = getTransactionsForDate(selectedDate);

  // Group transactions by date for the selected date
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

  const groupedTransactions = groupTransactionsByDate(selectedDateTransactions);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -15, scale: 0.98 },
    visible: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 350,
        damping: 25,
      },
    },
  };

  // Calculate daily total for selected date
  const dailyTotal = selectedDateTransactions.reduce((sum, transaction) => {
    const amount =
      transaction.transaction_type === "income"
        ? transaction.amount
        : -transaction.amount;
    return sum + amount;
  }, 0);

  const dailyIncome = selectedDateTransactions
    .filter((t) => t.transaction_type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const dailyExpenses = selectedDateTransactions
    .filter((t) => t.transaction_type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-4">
      {/* Date Navigation */}
      <Card variant="glass" padding="sm">
        <CardContent className="p-3">
          <MiniCalendar
            className="border-0 bg-transparent p-0"
            value={selectedDate}
            onValueChange={(date) => date && setSelectedDate(date)}
            days={7}
          >
            <div className="flex w-full items-center justify-between">
              <MiniCalendarNavigation asChild direction="prev">
                <Button size="icon-sm" variant="ghost">
                  <ArrowLeft className="size-4" />
                </Button>
              </MiniCalendarNavigation>

              <MiniCalendarDays className="flex-1 justify-center gap-1">
                {(date) => (
                  <MiniCalendarDay
                    date={date}
                    key={date.toISOString()}
                    className="h-auto min-w-[2.5rem] p-1.5"
                  />
                )}
              </MiniCalendarDays>

              <MiniCalendarNavigation asChild direction="next">
                <Button size="icon-sm" variant="ghost">
                  <ArrowRight className="size-4" />
                </Button>
              </MiniCalendarNavigation>
            </div>
          </MiniCalendar>
        </CardContent>
      </Card>

      {/* Selected Date Summary */}
      {selectedDateTransactions.length > 0 && (
        <Card variant="glass" padding="sm">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">
                  {formatDateHeader(selectedDate.toISOString())}
                </h3>
                <p className="text-muted-foreground text-xs">
                  {selectedDateTransactions.length} transaction
                  {selectedDateTransactions.length !== 1 ? "s" : ""}
                </p>
              </div>

              <div className="space-y-1 text-right">
                <p
                  className={cn(
                    "text-sm font-bold",
                    dailyTotal >= 0 ? "text-green-600" : "text-red-600"
                  )}
                >
                  {dailyTotal >= 0 ? "+" : ""}
                  {formatCurrency(dailyTotal)}
                </p>
                <div className="flex gap-2 text-xs">
                  {dailyIncome > 0 && (
                    <span className="text-green-600">
                      +{formatCurrency(dailyIncome)}
                    </span>
                  )}
                  {dailyExpenses > 0 && (
                    <span className="text-red-600">
                      -{formatCurrency(dailyExpenses)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Transactions List */}
      {selectedDateTransactions.length === 0 ? (
        <Card variant="glass">
          <CardContent className="p-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="bg-muted/50 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl">
                <CreditCard className="text-muted-foreground h-6 w-6" />
              </div>
              <h3 className="text-foreground mb-2 text-base font-medium">
                No transactions
              </h3>
              <p className="text-muted-foreground text-sm">
                No transactions found for{" "}
                {formatDateHeader(selectedDate.toISOString().split("T")[0])}
              </p>
            </motion.div>
          </CardContent>
        </Card>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-2"
        >
          <AnimatePresence mode="wait">
            {groupedTransactions.map(([date, dayTransactions]) => (
              <motion.div key={date} className="space-y-2">
                {/* Transactions for the selected date */}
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
                        transition: { duration: 0.15 },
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
                      <div className="flex min-w-0 flex-1 items-center space-x-3">
                        {/* Icon */}
                        <motion.div
                          className={cn(
                            "relative flex-shrink-0",
                            "h-10 w-10 rounded-xl",
                            "flex items-center justify-center",
                            "shadow-sm",
                            isIncome
                              ? "bg-gradient-to-br from-green-50 to-green-100/60 dark:from-green-950/30 dark:to-green-900/20"
                              : "from-muted to-muted/60 bg-gradient-to-br",
                            "transition-shadow duration-200 group-hover:shadow-md"
                          )}
                          whileHover={{ scale: 1.05, rotate: 3 }}
                          transition={{ duration: 0.15 }}
                        >
                          <Icon
                            className={cn(
                              "h-5 w-5",
                              isIncome
                                ? "text-green-600 dark:text-green-400"
                                : "text-muted-foreground"
                            )}
                          />
                        </motion.div>

                        {/* Transaction details */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="text-foreground truncate text-sm leading-none font-medium">
                              {transaction.merchant_name ||
                                transaction.description ||
                                "Transaction"}
                            </p>

                            {transaction.is_ai_parsed && (
                              <Badge
                                variant="premium"
                                size="sm"
                                leftIcon={<Sparkles className="h-3 w-3" />}
                              >
                                AI
                              </Badge>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {transaction.category && (
                              <Badge variant="outline" size="sm">
                                {transaction.category}
                              </Badge>
                            )}
                            <span className="text-muted-foreground text-xs">
                              {formatTime(transaction.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right side - Amount */}
                      <div className="ml-3 flex-shrink-0 text-right">
                        <motion.p
                          className={cn(
                            "text-base font-semibold",
                            isIncome
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          )}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.05 }}
                        >
                          {isIncome ? "+" : "-"}
                          {formatCurrency(transaction.amount)}
                        </motion.p>

                        <p className="text-muted-foreground text-xs">
                          {transaction.currency}
                        </p>
                      </div>

                      {/* Gradient border on hover */}
                      <div className="from-primary/5 to-primary/5 pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-r via-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </motion.div>
                  );
                })}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
