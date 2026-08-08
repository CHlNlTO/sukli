"use client";

import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import React from "react";

interface BalanceCardsProps {
  income: number;
  expenses: number;
  total: number;
}

interface CompactBalanceCard {
  title: string;
  amount: number;
  icon: React.ComponentType<{ className?: string }>;
  color: {
    text: string;
    bg: string;
    icon: string;
  };
  prefix?: string;
}

export function CompactBalanceCards({
  income,
  expenses,
  total,
}: BalanceCardsProps): React.JSX.Element {
  const formatCurrency = (amount: number): string => {
    // Format with K/M abbreviations for better space usage
    const absAmount = Math.abs(amount);
    if (absAmount >= 1000000) {
      return `₱${(absAmount / 1000000).toFixed(1)}M`;
    }
    if (absAmount >= 1000) {
      return `₱${(absAmount / 1000).toFixed(1)}K`;
    }
    return `₱${absAmount.toFixed(0)}`;
  };

  const cards: CompactBalanceCard[] = [
    {
      title: "Income",
      amount: income,
      icon: TrendingUp,
      color: {
        text: "text-green-600 dark:text-green-400",
        bg: "bg-green-50/80 dark:bg-green-950/30",
        icon: "text-green-500",
      },
      prefix: "+",
    },
    {
      title: "Expenses",
      amount: expenses,
      icon: TrendingDown,
      color: {
        text: "text-red-600 dark:text-red-400",
        bg: "bg-red-50/80 dark:bg-red-950/30",
        icon: "text-red-500",
      },
      prefix: "-",
    },
    {
      title: "Net",
      amount: total,
      icon: Wallet,
      color: {
        text:
          total >= 0
            ? "text-blue-600 dark:text-blue-400"
            : "text-orange-600 dark:text-orange-400",
        bg:
          total >= 0
            ? "bg-blue-50/80 dark:bg-blue-950/30"
            : "bg-orange-50/80 dark:bg-orange-950/30",
        icon: total >= 0 ? "text-blue-500" : "text-orange-500",
      },
    },
  ];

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

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: 10,
      scale: 0.98,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 400,
        damping: 25,
      },
    },
  };

  return (
    <motion.div
      className="grid grid-cols-3 gap-2 sm:gap-3"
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
            transition: { duration: 0.15 },
          }}
          whileTap={{ scale: 0.98 }}
        >
          <Card
            variant="glass"
            padding="sm"
            className={cn(
              "group relative cursor-pointer overflow-hidden",
              "transition-all duration-200 hover:shadow-md",
              card.color.bg,
              "border-border/30 border"
            )}
          >
            {/* Compact content layout */}
            <CardContent className="relative space-y-2 p-3">
              {/* Icon and title row */}
              <div className="flex items-center justify-between">
                <motion.div
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-lg",
                    card.color.bg.replace("/80", "/60").replace("/30", "/20"),
                    "transition-transform duration-200 group-hover:scale-110"
                  )}
                  whileHover={{ rotate: 5 }}
                >
                  <card.icon className={cn("h-3 w-3", card.color.icon)} />
                </motion.div>

                <p className="text-muted-foreground ml-1 truncate text-xs font-medium">
                  {card.title}
                </p>
              </div>

              {/* Amount - with proper text sizing and overflow handling */}
              <div className="min-w-0">
                <motion.p
                  className={cn(
                    "truncate font-bold",
                    "text-sm sm:text-base", // Responsive text size
                    card.color.text
                  )}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + index * 0.05 }}
                  title={`${card.prefix || ""}${new Intl.NumberFormat("en-PH", {
                    style: "currency",
                    currency: "PHP",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  }).format(card.amount)}`} // Tooltip shows full amount
                >
                  {card.prefix}
                  {formatCurrency(card.amount)}
                </motion.p>
              </div>

              {/* Subtle progress indicator */}
              <div className="bg-muted/20 h-0.5 w-full overflow-hidden rounded-full">
                <motion.div
                  className={cn(
                    "h-full rounded-full",
                    card.color.icon.replace("text-", "bg-")
                  )}
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.min((Math.abs(card.amount) / Math.max(income, expenses, Math.abs(total))) * 100, 100)}%`,
                  }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2 + index * 0.1,
                    ease: "easeOut",
                  }}
                />
              </div>
            </CardContent>

            {/* Subtle hover overlay */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
