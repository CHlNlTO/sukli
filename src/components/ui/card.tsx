import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const cardVariants = cva(
  [
    // Base styles - Premium foundation
    "flex flex-col",
    "rounded-2xl border",
    "text-card-foreground",
    "transition-all duration-200 ease-out",
    "relative overflow-hidden",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-card/80 backdrop-blur-sm",
          "border-border/40",
          "shadow-sm",
          "hover:shadow-md hover:border-border/60",
        ],
        elevated: [
          "bg-card",
          "border-border/20",
          "shadow-lg",
          "hover:shadow-xl hover:-translate-y-1",
        ],
        glass: [
          "glass-card",
          "border-white/20 dark:border-white/10",
          "hover:shadow-lg",
        ],
        outline: [
          "bg-transparent",
          "border-border border-2",
          "hover:bg-accent/30 hover:border-border/80",
        ],
        ghost: ["bg-transparent border-transparent", "hover:bg-accent/30"],
        premium: [
          "bg-gradient-to-br from-card via-card/95 to-card/90",
          "border-border/30",
          "shadow-lg",
          "hover:shadow-xl hover:shadow-primary/5",
          "hover:-translate-y-1",
          "before:absolute before:inset-0 before:rounded-2xl",
          "before:bg-gradient-to-br before:from-white/5 before:to-transparent",
          "before:pointer-events-none",
        ],
      },
      padding: {
        none: "p-0",
        sm: "p-4",
        default: "p-6",
        lg: "p-8",
        xl: "p-10",
      },
      spacing: {
        none: "gap-0",
        sm: "gap-3",
        default: "gap-6",
        lg: "gap-8",
      },
    },
    defaultVariants: {
      variant: "default",
      padding: "default",
      spacing: "default",
    },
  }
);

export interface CardProps
  extends
    React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  asChild?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    { className, variant, padding, spacing, asChild = false, ...props },
    ref
  ) => {
    const Comp = asChild ? "div" : "div";

    return (
      <Comp
        ref={ref}
        className={cn(cardVariants({ variant, padding, spacing, className }))}
        data-slot="card"
        {...props}
      />
    );
  }
);

Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-2", "text-left", className)}
    data-slot="card-header"
    {...props}
  />
));

CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement> & {
    as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  }
>(({ className, as: Component = "h3", ...props }, ref) => (
  <Component
    ref={ref}
    className={cn(
      "leading-tight font-semibold tracking-tight",
      "text-lg",
      className
    )}
    data-slot="card-title"
    {...props}
  />
));

CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-muted-foreground text-sm",
      "leading-relaxed",
      className
    )}
    data-slot="card-description"
    {...props}
  />
));

CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    spacing?: "none" | "sm" | "default" | "lg";
  }
>(({ className, spacing = "default", ...props }, ref) => {
  const spacingClasses = {
    none: "space-y-0",
    sm: "space-y-3",
    default: "space-y-4",
    lg: "space-y-6",
  };

  return (
    <div
      ref={ref}
      className={cn("flex-1", spacingClasses[spacing], className)}
      data-slot="card-content"
      {...props}
    />
  );
});

CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    variant?: "default" | "separated" | "ghost";
  }
>(({ className, variant = "default", ...props }, ref) => {
  const variantClasses = {
    default: "flex items-center space-x-4",
    separated: "flex items-center space-x-4 pt-6 border-t border-border/40",
    ghost: "flex items-center space-x-4 pt-4",
  };

  return (
    <div
      ref={ref}
      className={cn(variantClasses[variant], className)}
      data-slot="card-footer"
      {...props}
    />
  );
});

CardFooter.displayName = "CardFooter";

const CardAction = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center space-x-2", "ml-auto shrink-0", className)}
    data-slot="card-action"
    {...props}
  />
));

CardAction.displayName = "CardAction";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  CardAction,
  cardVariants,
};

// Type exports for external usage
export type CardVariant = VariantProps<typeof cardVariants>["variant"];
export type CardPadding = VariantProps<typeof cardVariants>["padding"];
export type CardSpacing = VariantProps<typeof cardVariants>["spacing"];
