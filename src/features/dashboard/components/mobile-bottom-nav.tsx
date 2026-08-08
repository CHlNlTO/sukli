"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Home, BarChart3, Settings, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navigation: NavigationItem[] = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Stats", href: "/stats", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function MobileBottomNav(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <>
      {/* Bottom Navigation */}
      <motion.nav
        className={cn(
          "fixed right-0 bottom-0 left-0 z-40",
          "bg-card/95 backdrop-blur-xl",
          "border-border/40 border-t",
          "mx-auto max-w-2xl",
          "md:rounded-t-3xl md:border-x",
          "shadow-lg"
        )}
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 30,
          delay: 0.1,
        }}
      >
        {/* Gradient overlay for premium effect */}
        <div className="from-background/5 pointer-events-none absolute inset-0 rounded-t-3xl bg-gradient-to-t to-transparent" />

        <div className="relative flex items-center justify-around px-4 py-2">
          {navigation.map((item, index) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className="group focus:ring-primary/30 relative rounded-xl p-3 focus:ring-2 focus:outline-none"
              >
                <motion.div
                  className="flex flex-col items-center space-y-1"
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {/* Active background */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        className={cn(
                          "absolute inset-0 rounded-xl",
                          "bg-primary/10 border-primary/20 border",
                          "shadow-sm"
                        )}
                        layoutId="activeTab"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}
                  </AnimatePresence>

                  {/* Icon container */}
                  <div className="relative">
                    <motion.div
                      className={cn(
                        "rounded-lg px-4 py-2 transition-colors duration-200",
                        isActive
                          ? "text-black"
                          : "group-hover:text-foreground text-zinc-900"
                      )}
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <item.icon className="h-5 w-5" />
                    </motion.div>

                    {/* Active indicator dot */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          className="bg-primary absolute -top-1 -right-1 h-2 w-2 rounded-full"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        />
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Label */}
                  <motion.span
                    className={cn(
                      "text-xs font-medium transition-colors duration-200",
                      isActive
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                    animate={{
                      opacity: isActive ? 1 : 0.8,
                      scale: isActive ? 1 : 0.95,
                    }}
                    transition={{ duration: 0.2 }}
                  >
                    {item.name}
                  </motion.span>
                </motion.div>
              </Link>
            );
          })}
        </div>

        {/* Safe area for iOS */}
        <div className="h-safe-area-inset-bottom" />
      </motion.nav>
    </>
  );
}
