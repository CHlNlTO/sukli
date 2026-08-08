"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Home, Settings, Wallet } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { SPRING_LAYOUT } from "@/lib/ease";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Stats", href: "/stats", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar(): React.JSX.Element {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  return (
    <aside className="border-border/60 bg-card/70 fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r backdrop-blur-xl lg:flex">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <div className="bg-primary text-primary-foreground flex h-9 w-9 items-center justify-center rounded-xl">
          <Wallet className="h-4 w-4" />
        </div>
        <span className="text-foreground text-lg font-semibold tracking-tight">
          Sukli
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
              )}
            >
              {active ? (
                <motion.span
                  layoutId="sidebar-active"
                  className="bg-primary/10 absolute inset-0 rounded-full"
                  transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
                />
              ) : null}
              <Icon className="relative h-4.5 w-4.5" />
              <span className="relative">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="text-muted-foreground px-5 py-4 text-xs">
        Money, with breathing room.
      </div>
    </aside>
  );
}
