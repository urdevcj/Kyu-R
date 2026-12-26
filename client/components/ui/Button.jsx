import { forwardRef } from "react";
import { cn } from "@/utils/cn";
import Spinner from "@/components/ui/Spinner";

const variantStyles = {
  primary: [
    "border border-transparent bg-[var(--kyu-purple)] text-white",
    "shadow-[0_2px_0_var(--kyu-purple-pressed)]",
    "hover:enabled:-translate-y-px hover:enabled:bg-[var(--kyu-purple-hover)] hover:enabled:shadow-[0_3px_0_var(--kyu-purple-pressed)]",
    "active:enabled:translate-y-px active:enabled:scale-[0.99] active:enabled:bg-[var(--kyu-purple-pressed)] active:enabled:shadow-none",
    "focus-visible:ring-[var(--kyu-focus)]",
    "disabled:border-transparent disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--kyu-disabled)] disabled:shadow-none",
  ].join(" "),
  secondary: [
    "border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] text-[var(--kyu-ink)]",
    "shadow-[0_1px_0_var(--kyu-border-strong)]",
    "hover:enabled:-translate-y-px hover:enabled:border-[var(--kyu-purple)] hover:enabled:bg-[var(--kyu-purple-soft)] hover:enabled:text-[var(--kyu-purple)] hover:enabled:shadow-[0_2px_0_var(--kyu-purple)]",
    "active:enabled:translate-y-px active:enabled:scale-[0.99] active:enabled:shadow-none",
    "focus-visible:ring-[var(--kyu-focus)]",
    "disabled:border-[var(--kyu-border)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--kyu-disabled)] disabled:shadow-none",
  ].join(" "),
  ghost: [
    "border border-transparent bg-transparent text-[var(--kyu-purple)]",
    "hover:enabled:bg-[var(--kyu-purple-soft)]",
    "active:enabled:scale-[0.98] active:enabled:bg-[var(--kyu-purple-soft)]",
    "focus-visible:ring-[var(--kyu-focus)]",
    "disabled:text-[var(--kyu-disabled)]",
  ].join(" "),
  destructive: [
    "border border-transparent bg-[var(--kyu-error)] text-white",
    "shadow-[0_2px_0_color-mix(in_srgb,var(--kyu-error)_75%,black)]",
    "hover:enabled:-translate-y-px hover:enabled:brightness-105 hover:enabled:shadow-[0_3px_0_color-mix(in_srgb,var(--kyu-error)_75%,black)]",
    "active:enabled:translate-y-px active:enabled:scale-[0.99] active:enabled:brightness-95 active:enabled:shadow-none",
    "focus-visible:ring-[var(--kyu-error)]",
    "disabled:border-transparent disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--kyu-disabled)] disabled:shadow-none",
  ].join(" "),
  "destructive-ghost": [
    "border border-transparent bg-transparent text-[var(--kyu-error)]",
    "hover:enabled:bg-[var(--kyu-error)]/10",
    "active:enabled:scale-[0.98] active:enabled:bg-[var(--kyu-error)]/15",
    "focus-visible:ring-[var(--kyu-error)]",
    "disabled:text-[var(--kyu-disabled)]",
  ].join(" "),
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
  {
    variant = "primary",
    size = "md",
    loading = false,
    iconOnly = false,
    fullWidth = false,
    leftIcon,
    rightIcon,
    children,
    className,
    disabled,
    ...props
  },
  ref
) {
  const isDisabled = disabled || loading;
  const resolvedSize = iconOnly ? `icon-${size}` : size;

  return (
    <button
      ref={ref}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading}
      className={cn(
        "relative inline-flex items-center justify-center whitespace-nowrap select-none",
        "rounded-[var(--control-radius)] font-semibold tracking-[-0.005em]",
        "transform-gpu transition-[color,background-color,border-color,box-shadow,transform,filter] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
        "motion-reduce:transform-none motion-reduce:transition-none",
        "touch-manipulation focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-page)]",
        "disabled:cursor-not-allowed disabled:translate-y-0 disabled:scale-100 disabled:transform-none disabled:opacity-65 active:enabled:duration-100",
        variantStyles[variant],
        sizeStyles[resolvedSize],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading && (
        <span
          className="absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <Spinner
            size={size === "lg" ? "md" : "sm"}
            className="text-current opacity-80"
          />
        </span>
      )}
      <span
        className={cn(
          "flex items-center",
          size === "sm" ? "gap-1.5" : "gap-2",
          loading && "invisible"
        )}
      >
        {leftIcon && (
          <span className="shrink-0 leading-none" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        {!iconOnly && children}
        {rightIcon && (
          <span className="shrink-0 leading-none" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </span>
    </button>
  );
});

export default Button;
