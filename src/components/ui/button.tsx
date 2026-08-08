import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    // Base styles - Premium foundation
    "inline-flex items-center justify-center gap-3",
    "font-medium text-sm leading-none",
    "whitespace-nowrap rounded-xl",
    "transition-all duration-200 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "relative overflow-hidden",
    "btn-premium",
    // Icon handling
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-gradient-to-b from-primary to-primary/90",
          "text-primary-foreground",
          "shadow-sm border border-primary/20",
          "hover:shadow-md hover:scale-[1.02]",
          "active:scale-[0.98] active:shadow-sm",
          "dark:border-primary/30",
        ],
        destructive: [
          "bg-gradient-to-b from-destructive to-destructive/90",
          "text-destructive-foreground",
          "shadow-sm border border-destructive/20",
          "hover:shadow-md hover:scale-[1.02]",
          "active:scale-[0.98] active:shadow-sm",
          "focus-visible:ring-destructive/30",
        ],
        outline: [
          "border-2 border-border/60",
          "bg-background/50 backdrop-blur-sm",
          "text-foreground",
          "shadow-sm",
          "hover:bg-accent/50 hover:border-border",
          "hover:shadow-md hover:scale-[1.02]",
          "active:scale-[0.98] active:shadow-sm",
          "dark:border-border/40 dark:hover:border-border/60",
        ],
        secondary: [
          "bg-gradient-to-b from-secondary to-secondary/80",
          "text-secondary-foreground",
          "border border-border/40",
          "shadow-sm",
          "hover:bg-secondary/90 hover:shadow-md",
          "hover:scale-[1.02]",
          "active:scale-[0.98] active:shadow-sm",
        ],
        ghost: [
          "text-foreground",
          "hover:bg-accent/60 hover:text-accent-foreground",
          "hover:shadow-sm hover:scale-[1.02]",
          "active:scale-[0.98]",
          "data-[state=open]:bg-accent/60",
        ],
        link: [
          "text-primary underline-offset-4",
          "hover:underline hover:text-primary/80",
          "focus-visible:ring-primary/30",
        ],
        premium: [
          "bg-gradient-to-r from-primary via-primary/90 to-primary",
          "text-primary-foreground",
          "shadow-lg border border-primary/30",
          "hover:shadow-xl hover:scale-[1.02]",
          "hover:shadow-primary/25",
          "active:scale-[0.98] active:shadow-lg",
          "before:absolute before:inset-0",
          "before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent",
          "before:translate-x-[-100%] hover:before:translate-x-[100%]",
          "before:transition-transform before:duration-500",
        ],
        glass: [
          "glass-card",
          "text-foreground",
          "hover:shadow-lg hover:scale-[1.02]",
          "active:scale-[0.98] active:shadow-md",
          "border-white/20 dark:border-white/10",
        ],
      },
      size: {
        default: "h-11 px-6 py-3",
        sm: "h-9 px-4 py-2 text-xs rounded-lg",
        lg: "h-13 px-8 py-4 text-base rounded-2xl",
        xl: "h-16 px-10 py-5 text-lg rounded-2xl",
        icon: "h-11 w-11 p-0",
        "icon-sm": "h-9 w-9 p-0 rounded-lg",
        "icon-lg": "h-13 w-13 p-0 rounded-2xl",
      },
      fullWidth: {
        true: "w-full",
        false: "w-auto",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      asChild = false,
      loading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";

    const isDisabled = disabled || loading;

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, fullWidth, className }))}
        ref={ref}
        disabled={isDisabled}
        data-loading={loading}
        {...props}
      >
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          </div>
        )}

        <span className={cn("flex items-center gap-3", loading && "opacity-0")}>
          {leftIcon && (
            <span className="shrink-0 [&_svg]:size-4">{leftIcon}</span>
          )}

          {children}

          {rightIcon && (
            <span className="shrink-0 [&_svg]:size-4">{rightIcon}</span>
          )}
        </span>
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };

// Type exports for external usage
export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];
export type ButtonSize = VariantProps<typeof buttonVariants>["size"];
