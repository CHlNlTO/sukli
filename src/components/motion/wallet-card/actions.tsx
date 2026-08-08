"use client";

import { BarChart3, Camera, PenTool, Upload } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentType } from "react";
import { SPRING_PRESS } from "@/lib/ease";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";

type WalletAction = {
  key: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  onClick?: () => void;
};

/**
 * Sukli-adapted wallet actions: Add / Scan / Upload / Stats.
 */
export function WalletActions({
  onSend,
  onDeposit,
  onSwap,
  onBuy,
}: {
  onSend?: () => void;
  onDeposit?: () => void;
  onSwap?: () => void;
  onBuy?: () => void;
}) {
  const reduce = useReducedMotion();
  const canHover = useHoverCapable();

  const actions: WalletAction[] = [
    { key: "add", label: "Add", icon: PenTool, onClick: onSend },
    { key: "scan", label: "Scan", icon: Camera, onClick: onDeposit },
    { key: "upload", label: "Upload", icon: Upload, onClick: onSwap },
    { key: "stats", label: "Stats", icon: BarChart3, onClick: onBuy },
  ];

  return (
    <div className="flex items-start justify-between gap-2">
      {actions.map(({ key, label, icon: Icon, onClick }) => (
        <motion.button
          key={key}
          type="button"
          onClick={onClick}
          whileTap={reduce ? undefined : { scale: 0.94 }}
          whileHover={reduce || !canHover ? undefined : { y: -2, scale: 1.04 }}
          transition={SPRING_PRESS}
          className="flex flex-1 cursor-pointer flex-col items-center gap-2 outline-none"
        >
          <span className="border-border bg-muted text-foreground group-hover:border-primary/40 flex h-11 w-11 items-center justify-center rounded-full border transition-colors">
            <Icon className="h-4 w-4" />
          </span>
          <span className="text-muted-foreground text-xs font-medium">
            {label}
          </span>
        </motion.button>
      ))}
    </div>
  );
}
