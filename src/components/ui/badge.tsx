import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    // Base styles - Premium foundation
    "inline-flex items-center justify-center gap-1.5",
    "px-3 py-1.5 text-xs font-medium",
    "rounded-full border",
    "whitespace-nowrap shrink-0",
    "transition-all duration-200 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
    // Icon handling
    "[&_svg]:size-3 [&_svg]:shrink-0 [&_svg]:pointer-events-none",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-primary/10 text-primary",
          "border-primary/20",
          "hover:bg-primary/15 hover:border-primary/30",
          "dark:bg-primary/15 dark:border-primary/25",
        ],
        secondary: [
          "bg-secondary/60 text-secondary-foreground",
          "border-border/40",
          "hover:bg-secondary/80 hover:border-border/60",
        ],
        destructive: [
          "bg-destructive/10 text-destructive",
          "border-destructive/20",
          "hover:bg-destructive/15 hover:border-destructive/30",
          "focus-visible:ring-destructive/30",
          "dark:bg-destructive/15 dark:border-destructive/25",
        ],
        outline: [
          "bg-transparent text-foreground",
          "border-border",
          "hover:bg-accent/50 hover:text-accent-foreground",
          "hover:border-border/80",
        ],
        success: [
          "bg-green-50 text-green-700",
          "border-green-200",
          "hover:bg-green-100 hover:border-green-300",
          "dark:bg-green-900/20 dark:text-green-400",
          "dark:border-green-800/40 dark:hover:bg-green-900/30",
        ],
        warning: [
          "bg-amber-50 text-amber-700",
          "border-amber-200",
          "hover:bg-amber-100 hover:border-amber-300",
          "dark:bg-amber-900/20 dark:text-amber-400",
          "dark:border-amber-800/40 dark:hover:bg-amber-900/30",
        ],
        info: [
          "bg-blue-50 text-blue-700",
          "border-blue-200",
          "hover:bg-blue-100 hover:border-blue-300",
          "dark:bg-blue-900/20 dark:text-blue-400",
          "dark:border-blue-800/40 dark:hover:bg-blue-900/30",
        ],
        premium: [
          "bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10",
          "text-primary border-primary/30",
          "shadow-sm hover:shadow-md",
          "hover:scale-105 hover:bg-gradient-to-r hover:from-primary/15 hover:via-primary/10 hover:to-primary/15",
          "dark:from-primary/15 dark:via-primary/10 dark:to-primary/15",
        ],
        glass: [
          "glass-card text-foreground",
          "border-white/20 dark:border-white/10",
          "hover:shadow-sm",
        ],
      },
      size: {
        sm: "px-2 py-0.5 text-xs rounded-md",
        default: "px-3 py-1.5 text-xs",
        lg: "px-4 py-2 text-sm rounded-full",
      },
      interactive: {
        true: "cursor-pointer hover:scale-105 active:scale-95",
        false: "cursor-default",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      interactive: false,
    },
  }
);

export interface BadgeProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  asChild?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  (
    {
      className,
      variant,
      size,
      interactive,
      asChild = false,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={ref}
        className={cn(badgeVariants({ variant, size, interactive, className }))}
        data-slot="badge"
        {...props}
      >
        {leftIcon && (
          <span className="shrink-0 [&_svg]:size-3">{leftIcon}</span>
        )}

        {children}

        {rightIcon && (
          <span className="shrink-0 [&_svg]:size-3">{rightIcon}</span>
        )}
      </Comp>
    );
  }
);

Badge.displayName = "Badge";

export { Badge, badgeVariants };

// Type exports for external usage
export type BadgeVariant = VariantProps<typeof badgeVariants>["variant"];
export type BadgeSize = VariantProps<typeof badgeVariants>["size"];
