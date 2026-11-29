import { forwardRef } from "react";
import { cn } from "@/utils/cn";

const variantStyles = {
  outlined:
    "border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]",
  elevated:
    "border border-transparent bg-[var(--md-sys-color-surface-container-low)] shadow-[var(--md-sys-elevation-level1)]",
  filled:
    "border border-transparent bg-[var(--md-sys-color-surface-container)]",
  interactive:
    "border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] transition-colors duration-[var(--md-sys-motion-duration-short4)] ease-[var(--md-sys-motion-easing-standard)] hover:bg-[var(--md-sys-color-surface-container-low)] focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--md-sys-color-primary)]",
};

const paddingStyles = {
  none: "p-0",
  sm: "p-3",
  md: "p-4 sm:p-5",
  lg: "p-5 sm:p-6",
};

const Card = forwardRef(function Card(
  {
    as: Component = "div",
    variant = "outlined",
    padding = "md",
    className,
    children,
    ...props
  },
  ref
) {
  return (
    <Component
      ref={ref}
      className={cn(
        "min-w-0 rounded-[var(--md-sys-shape-corner-large)] text-[var(--md-sys-color-on-surface)]",
        variantStyles[variant] ?? variantStyles.outlined,
        paddingStyles[padding] ?? paddingStyles.md,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
});

export default Card;
