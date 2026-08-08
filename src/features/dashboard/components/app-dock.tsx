"use client";

import { usePathname, useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { BarChart3, Home, Plus, Settings } from "lucide-react";
import { Dock, DockItem } from "@/components/motion/dock";
import { Tooltip } from "@/components/motion/tooltip";
import { useAppShell } from "./app-shell-context";
import { cn } from "@/lib/utils";

export function AppDock(): React.JSX.Element {
  const pathname = usePathname();
  const router = useRouter();
  const { openAddTransaction } = useAppShell();

  const homeActive =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const statsActive = pathname === "/stats" || pathname.startsWith("/stats/");
  const settingsActive =
    pathname === "/settings" || pathname.startsWith("/settings/");

  return (
    <div className="pointer-events-none fixed right-0 bottom-5 left-0 z-40 flex justify-center px-4">
      <Dock
        size={44}
        className="border-border bg-card pointer-events-auto shadow-lg"
      >
        <Tooltip content="Home" side="top">
          <DockItem
            aria-label="Home"
            active={homeActive}
            onClick={() => router.push("/dashboard")}
          >
            <Home
              className={cn(
                "h-5 w-5",
                homeActive ? "text-primary" : "text-foreground/80"
              )}
            />
          </DockItem>
        </Tooltip>
        <Tooltip content="Stats" side="top">
          <DockItem
            aria-label="Stats"
            active={statsActive}
            onClick={() => router.push("/stats")}
          >
            <BarChart3
              className={cn(
                "h-5 w-5",
                statsActive ? "text-primary" : "text-foreground/80"
              )}
            />
          </DockItem>
        </Tooltip>
        <Tooltip content="Add" side="top">
          <DockItem
            aria-label="Add transaction"
            onClick={() => openAddTransaction()}
            className="bg-primary/10"
          >
            <Plus className="text-primary h-5 w-5" />
          </DockItem>
        </Tooltip>
        <Tooltip content="Settings" side="top">
          <DockItem
            aria-label="Settings"
            active={settingsActive}
            onClick={() => router.push("/settings")}
          >
            <Settings
              className={cn(
                "h-5 w-5",
                settingsActive ? "text-primary" : "text-foreground/80"
              )}
            />
          </DockItem>
        </Tooltip>
        <div className="flex size-11 items-center justify-center">
          <UserButton
            afterSignOutUrl="/"
            appearance={{
              elements: {
                userButtonAvatarBox: "size-8 rounded-full",
              },
            }}
          />
        </div>
      </Dock>
    </div>
  );
}
