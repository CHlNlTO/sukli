"use client";

import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import React from "react";

interface BalanceCardsProps {
  income: number;
  expenses: number;
  total: number;
}

interface BalanceCard {
  title: string;
  amount: number;
  icon: React.ComponentType<{ className?: string }>;
  trend?: {
    value: number;
    isPositive: boolean;
    period: string;
  };
  color: {
    text: string;
    bg: string;
    border: string;
    icon: string;
    accent: string;
  };
  prefix?: string;
}

export function BalanceCards({
  income,
  expenses,
  total,
}: BalanceCardsProps): React.JSX.Element {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.abs(amount));
  };

  const formatTrend = (value: number): string => {
    return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
  };

  // Calculate mock trends (in a real app, this would come from your data)
  const calculateTrend = (
    current: number,
    type: "income" | "expenses" | "total"
  ): { value: number; isPositive: boolean } => {
    // Mock calculation - in real app, compare with previous period
    const mockPrevious = current * 0.85; // Simulate 15% growth
    const change = ((current - mockPrevious) / mockPrevious) * 100;

    if (type === "expenses") {
      return { value: Math.abs(change), isPositive: change < 0 }; // Lower expenses is positive
    }
    return { value: Math.abs(change), isPositive: change > 0 };
  };

  const cards: BalanceCard[] = [
    {
      title: "Income",
      amount: income,
      icon: TrendingUp,
      trend: {
        ...calculateTrend(income, "income"),
        period: "vs last month",
      },
      color: {
        text: "text-green-700 dark:text-green-400",
        bg: "bg-green-50/80 dark:bg-green-950/30",
        border: "border-green-200/60 dark:border-green-800/40",
        icon: "text-green-600 dark:text-green-400",
        accent: "bg-green-500",
      },
      prefix: "+",
    },
    {
      title: "Expenses",
      amount: expenses,
      icon: TrendingDown,
      trend: {
        ...calculateTrend(expenses, "expenses"),
        period: "vs last month",
      },
      color: {
        text: "text-red-700 dark:text-red-400",
        bg: "bg-red-50/80 dark:bg-red-950/30",
        border: "border-red-200/60 dark:border-red-800/40",
        icon: "text-red-600 dark:text-red-400",
        accent: "bg-red-500",
      },
      prefix: "-",
    },
    {
      title: "Net Balance",
      amount: total,
      icon: Wallet,
      trend: {
        ...calculateTrend(total, "total"),
        period: "vs last month",
      },
      color: {
        text:
          total >= 0
            ? "text-blue-700 dark:text-blue-400"
            : "text-orange-700 dark:text-orange-400",
        bg:
          total >= 0
            ? "bg-blue-50/80 dark:bg-blue-950/30"
            : "bg-orange-50/80 dark:bg-orange-950/30",
        border:
          total >= 0
            ? "border-blue-200/60 dark:border-blue-800/40"
            : "border-orange-200/60 dark:border-orange-800/40",
        icon:
          total >= 0
            ? "text-blue-600 dark:text-blue-400"
            : "text-orange-600 dark:text-orange-400",
        accent: total >= 0 ? "bg-blue-500" : "bg-orange-500",
      },
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 20,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 24,
      },
    },
  };

  return (
    <motion.div
      className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          variants={cardVariants}
          whileHover={{
            scale: 1.02,
            transition: { duration: 0.2 },
          }}
          whileTap={{ scale: 0.98 }}
        >
          <Card
            variant="glass"
            padding="lg"
            className={cn(
              "group relative cursor-pointer overflow-hidden",
              "transition-all duration-300 hover:shadow-lg",
              card.color.bg,
              card.color.border,
              "border"
            )}
          >
            {/* Gradient accent bar */}
            <div
              className={cn(
                "absolute top-0 right-0 left-0 h-1",
                card.color.accent
              )}
            />

            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-gradient-to-br from-current to-transparent" />
            </div>

            <CardContent className="relative space-y-4">
              {/* Header with icon and trend */}
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <motion.div
                    className={cn(
                      "rounded-xl p-2.5",
                      card.color.bg.replace("/80", "/60").replace("/30", "/20"),
                      "transition-transform duration-300 group-hover:scale-110"
                    )}
                    whileHover={{ rotate: 5 }}
                  >
                    <card.icon className={cn("h-5 w-5", card.color.icon)} />
                  </motion.div>

                  <div>
                    <p className="text-muted-foreground text-sm font-medium">
                      {card.title}
                    </p>
                    <p className="text-muted-foreground/70 mt-0.5 text-xs">
                      This month
                    </p>
                  </div>
                </div>

                {/* Trend indicator */}
                {card.trend && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <Badge
                      variant={card.trend.isPositive ? "success" : "warning"}
                      size="sm"
                      leftIcon={
                        card.trend.isPositive ? (
                          <ArrowUpRight className="h-3 w-3" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3" />
                        )
                      }
                    >
                      {formatTrend(card.trend.value)}
                    </Badge>
                  </motion.div>
                )}
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <motion.p
                  className={cn(
                    "text-2xl font-bold lg:text-3xl",
                    card.color.text
                  )}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  {card.prefix}
                  {formatCurrency(card.amount)}
                </motion.p>

                {/* Trend description */}
                {card.trend && (
                  <motion.p
                    className="text-muted-foreground text-xs"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    {card.trend.isPositive ? "↗" : "↘"} {card.trend.period}
                  </motion.p>
                )}
              </div>

              {/* Visual indicator bar */}
              <div className="space-y-2">
                <div className="bg-muted/30 h-1.5 w-full overflow-hidden rounded-full">
                  <motion.div
                    className={cn("h-full rounded-full", card.color.accent)}
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.min((Math.abs(card.amount) / Math.max(income, expenses, Math.abs(total))) * 100, 100)}%`,
                    }}
                    transition={{
                      duration: 1,
                      delay: 0.6 + index * 0.1,
                      ease: "easeOut",
                    }}
                  />
                </div>
              </div>
            </CardContent>

            {/* Hover overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
