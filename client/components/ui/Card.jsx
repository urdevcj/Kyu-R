import { forwardRef } from "react";
import { cn } from "@/utils/cn";

const variantStyles = {
  outlined: "border border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-[var(--shadow-card)]",
  elevated: "border border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-[var(--shadow-card)]",
  filled: "border border-transparent bg-[var(--color-bg-muted)]",
  interactive: "border border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-[var(--shadow-card)] transition-[border-color,box-shadow,transform] duration-150 hover:-translate-y-0.5 hover:border-[var(--kyu-purple)] hover:shadow-[var(--shadow-card-hover)] focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--kyu-focus)]",
};
const paddingStyles = { none: "p-0", sm: "p-3", md: "p-4 sm:p-5", lg: "p-5 sm:p-6" };

const Card = forwardRef(function Card({ as: Component = "div", variant = "outlined", padding = "md", className, children, ...props }, ref) {
  return <Component ref={ref} className={cn("min-w-0 rounded-[var(--surface-radius-md)] text-[var(--kyu-ink)]", variantStyles[variant] ?? variantStyles.outlined, paddingStyles[padding] ?? paddingStyles.md, className)} {...props}>{children}</Component>;
});
export default Card;
