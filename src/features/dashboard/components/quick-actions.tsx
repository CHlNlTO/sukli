"use client";

import { motion } from "framer-motion";
import {
  Camera,
  Upload,
  PenTool,
  BarChart3,
  Zap,
  ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import React from "react";

interface QuickAction {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  action: () => void;
  isPopular?: boolean;
  comingSoon?: boolean;
}

export function QuickActions(): React.JSX.Element {
  const router = useRouter();

  const actions: QuickAction[] = [
    {
      title: "Scan Receipt",
      description: "Take a photo",
      icon: Camera,
      gradient: "from-blue-500 to-blue-600",
      action: () => router.push("/scan-receipt"),
      isPopular: true,
    },
    {
      title: "Upload Image",
      description: "From gallery",
      icon: Upload,
      gradient: "from-green-500 to-green-600",
      action: () => router.push("/upload-receipt"),
    },
    {
      title: "Add Manually",
      description: "Enter details",
      icon: PenTool,
      gradient: "from-purple-500 to-purple-600",
      action: () => router.push("/add-transaction"),
    },
    {
      title: "View Analytics",
      description: "Insights & trends",
      icon: BarChart3,
      gradient: "from-orange-500 to-orange-600",
      action: () => router.push("/stats"),
      comingSoon: true,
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

  const itemVariants = {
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
    <Card variant="glass" className="overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            Quick Actions
            <Zap className="text-primary h-4 w-4" />
          </CardTitle>
          <Badge variant="secondary" size="sm">
            {actions.filter((a) => !a.comingSoon).length} available
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 gap-4"
        >
          {actions.map((action, index) => (
            <motion.button
              key={action.title}
              variants={itemVariants}
              whileHover={{
                scale: action.comingSoon ? 1 : 1.02,
                y: action.comingSoon ? 0 : -2,
              }}
              whileTap={{
                scale: action.comingSoon ? 1 : 0.98,
              }}
              onClick={action.comingSoon ? undefined : action.action}
              disabled={action.comingSoon}
              className={cn(
                "group relative overflow-hidden",
                "rounded-2xl p-6 text-left",
                "from-card/60 to-card/40 bg-gradient-to-br",
                "border-border/40 border",
                "transition-all duration-300 ease-out",
                "focus:ring-primary/30 focus:ring-2 focus:ring-offset-2 focus:outline-none",
                !action.comingSoon && [
                  "hover:border-border/60",
                  "hover:shadow-lg hover:shadow-black/5",
                  "cursor-pointer",
                ],
                action.comingSoon && ["cursor-not-allowed opacity-60"]
              )}
            >
              {/* Background gradient overlay */}
              <div
                className={cn(
                  "absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-5",
                  `bg-gradient-to-br ${action.gradient}`,
                  action.comingSoon && "group-hover:opacity-0"
                )}
              />

              {/* Content */}
              <div className="relative space-y-4">
                {/* Icon container */}
                <div className="flex items-start justify-between">
                  <motion.div
                    className={cn(
                      "relative",
                      "h-12 w-12 rounded-xl",
                      "flex items-center justify-center",
                      "shadow-sm",
                      `bg-gradient-to-br ${action.gradient}`,
                      "text-white",
                      !action.comingSoon && "group-hover:shadow-md",
                      "transition-shadow duration-200"
                    )}
                    whileHover={
                      !action.comingSoon
                        ? {
                            scale: 1.1,
                            rotate: 5,
                          }
                        : {}
                    }
                    transition={{ duration: 0.2 }}
                  >
                    <action.icon className="h-6 w-6" />

                    {/* Glow effect */}
                    {!action.comingSoon && (
                      <div
                        className={cn(
                          "absolute -inset-1 -z-10 rounded-xl blur-sm",
                          "opacity-0 transition-opacity duration-300 group-hover:opacity-30",
                          `bg-gradient-to-br ${action.gradient}`
                        )}
                      />
                    )}
                  </motion.div>

                  {/* Badges */}
                  <div className="flex flex-col gap-1">
                    {action.isPopular && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                      >
                        <Badge variant="success" size="sm">
                          Popular
                        </Badge>
                      </motion.div>
                    )}

                    {action.comingSoon && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                      >
                        <Badge variant="warning" size="sm">
                          Soon
                        </Badge>
                      </motion.div>
                    )}
                  </div>
                </div>

                {/* Text content */}
                <div className="space-y-2">
                  <h3 className="text-foreground group-hover:text-foreground/90 text-base font-semibold transition-colors duration-200">
                    {action.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {action.description}
                  </p>
                </div>

                {/* Action indicator */}
                {!action.comingSoon && (
                  <motion.div
                    className="text-muted-foreground group-hover:text-primary flex items-center text-xs transition-colors duration-200"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                  >
                    <span className="mr-1">Get started</span>
                    <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
                  </motion.div>
                )}
              </div>

              {/* Hover border effect */}
              {!action.comingSoon && (
                <div className="via-primary/10 pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              )}

              {/* Shimmer effect */}
              {!action.comingSoon && (
                <div className="absolute inset-0 overflow-hidden rounded-2xl">
                  <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/5 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full" />
                </div>
              )}
            </motion.button>
          ))}
        </motion.div>

        {/* Quick tip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="from-primary/5 via-primary/3 to-primary/5 border-primary/10 mt-6 rounded-xl border bg-gradient-to-r p-4"
        >
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full">
              <Zap className="text-primary h-3 w-3" />
            </div>
            <div className="space-y-1">
              <p className="text-foreground text-sm font-medium">Pro tip</p>
              <p className="text-muted-foreground text-xs leading-relaxed">
                Use <strong>Scan Receipt</strong> for the fastest expense
                tracking. Our AI extracts all details in seconds!
              </p>
            </div>
          </div>
        </motion.div>
      </CardContent>
    </Card>
  );
}
