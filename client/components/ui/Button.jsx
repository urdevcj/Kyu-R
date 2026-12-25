import { forwardRef } from "react";
import { cn } from "@/utils/cn";
import Spinner from "@/components/ui/Spinner";

const variantStyles = {
  primary: "bg-[var(--kyu-purple)] text-white shadow-sm hover:bg-[var(--kyu-purple-hover)] active:bg-[var(--kyu-purple-pressed)] focus-visible:ring-[var(--kyu-focus)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--kyu-disabled)] disabled:shadow-none",
  secondary: "border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] text-[var(--kyu-ink)] hover:enabled:border-[var(--kyu-purple)] hover:enabled:bg-[var(--kyu-purple-hover)] hover:enabled:text-white active:enabled:bg-[var(--kyu-purple-pressed)] active:enabled:text-white focus-visible:enabled:border-[var(--kyu-purple)] focus-visible:enabled:bg-[var(--kyu-purple-hover)] focus-visible:enabled:text-white focus-visible:ring-[var(--kyu-focus)] disabled:border-[var(--kyu-border)] disabled:text-[var(--kyu-disabled)]",
  ghost: "bg-transparent text-[var(--kyu-purple)] hover:enabled:bg-[var(--kyu-purple-hover)] hover:enabled:text-white active:enabled:bg-[var(--kyu-purple-pressed)] active:enabled:text-white focus-visible:enabled:bg-[var(--kyu-purple-hover)] focus-visible:enabled:text-white focus-visible:ring-[var(--kyu-focus)] disabled:text-[var(--kyu-disabled)]",
  destructive: "bg-[var(--kyu-error)] text-white hover:brightness-95 active:brightness-90 focus-visible:ring-[var(--kyu-error)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--kyu-disabled)]",
  "destructive-ghost": "bg-transparent text-[var(--kyu-error)] hover:enabled:bg-[var(--kyu-error)] hover:enabled:text-white active:enabled:bg-[var(--kyu-error)] active:enabled:text-white focus-visible:enabled:bg-[var(--kyu-error)] focus-visible:enabled:text-white focus-visible:ring-[var(--kyu-error)] disabled:text-[var(--kyu-disabled)]",
};
const sizeStyles = {
  sm: "min-h-11 px-3 text-sm gap-1.5 sm:min-h-9",
  md: "min-h-11 px-4 text-sm gap-2",
  lg: "min-h-12 px-6 text-base gap-2",
  "icon-sm": "h-11 w-11 sm:h-9 sm:w-9",
  "icon-md": "h-11 w-11",
  "icon-lg": "h-12 w-12",
};

const Button = forwardRef(function Button(
  { variant = "primary", size = "md", loading = false, iconOnly = false, fullWidth = false,
    leftIcon, rightIcon, children, className, disabled, ...props }, ref
) {
  const isDisabled = disabled || loading;
  const resolvedSize = iconOnly ? `icon-${size}` : size;
  return (
    <button ref={ref} disabled={isDisabled} aria-disabled={isDisabled} aria-busy={loading}
      className={cn(
        "relative inline-flex items-center justify-center rounded-[var(--control-radius)] font-extrabold tracking-[-0.01em]",
        "transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-out motion-reduce:transition-none",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-page)]",
        "disabled:cursor-not-allowed active:enabled:translate-y-px",
        variantStyles[variant], sizeStyles[resolvedSize], fullWidth && "w-full", className
      )} {...props}>
      {loading && <span className="absolute inset-0 flex items-center justify-center"><Spinner size={size === "lg" ? "md" : "sm"} className="text-current opacity-80" /></span>}
      <span className={cn("flex items-center", size === "sm" ? "gap-1.5" : "gap-2", loading && "invisible")}>
        {leftIcon && <span className="shrink-0 leading-none" aria-hidden="true">{leftIcon}</span>}
        {!iconOnly && children}
        {rightIcon && <span className="shrink-0 leading-none" aria-hidden="true">{rightIcon}</span>}
      </span>
    </button>
  );
});
export default Button;
