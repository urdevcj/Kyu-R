
import { forwardRef } from "react";
import { cn } from "@/utils/cn";
import Spinner from "@/components/ui/Spinner";

const variantStyles = {
  primary:
    "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)] shadow-[var(--md-sys-elevation-level1)] hover:brightness-105 active:brightness-95 hover:shadow-[var(--md-sys-elevation-level2)] active:shadow-none focus-visible:ring-[var(--md-sys-color-primary)] disabled:bg-[var(--md-sys-color-on-surface)]/[0.12] disabled:text-[var(--md-sys-color-on-surface)] disabled:text-opacity-[0.38] disabled:shadow-none disabled:hover:brightness-100 disabled:hover:shadow-none disabled:active:brightness-100",
  secondary:
    "border border-[var(--md-sys-color-outline)] bg-transparent text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary)] hover:text-[var(--md-sys-color-on-primary)] active:bg-[var(--md-sys-color-primary)]/90 active:text-[var(--md-sys-color-on-primary)] focus-visible:ring-[var(--md-sys-color-primary)] disabled:border-[var(--md-sys-color-on-surface)]/[0.12] disabled:bg-transparent disabled:text-[var(--md-sys-color-on-surface)] disabled:text-opacity-[0.38] disabled:hover:bg-transparent disabled:hover:text-[var(--md-sys-color-on-surface)] disabled:active:bg-transparent",
  ghost:
    "bg-transparent text-[var(--md-sys-color-primary)] hover:bg-[var(--md-sys-color-primary)] hover:text-[var(--md-sys-color-on-primary)] active:bg-[var(--md-sys-color-primary)]/90 active:text-[var(--md-sys-color-on-primary)] focus-visible:ring-[var(--md-sys-color-primary)] disabled:bg-transparent disabled:text-[var(--md-sys-color-on-surface)] disabled:text-opacity-[0.38] disabled:hover:bg-transparent disabled:hover:text-[var(--md-sys-color-on-surface)] disabled:active:bg-transparent",
  destructive:
    "bg-[var(--md-sys-color-error)] text-[var(--md-sys-color-on-error)] hover:brightness-95 active:brightness-90 focus-visible:ring-[var(--md-sys-color-error)] disabled:bg-[var(--md-sys-color-on-surface)]/[0.12] disabled:text-[var(--md-sys-color-on-surface)] disabled:text-opacity-[0.38] disabled:shadow-none disabled:hover:brightness-100 disabled:active:brightness-100",
  "destructive-ghost":
    "bg-transparent text-[var(--md-sys-color-error)] hover:bg-[var(--md-sys-color-error)] hover:text-[var(--md-sys-color-on-error)] active:bg-[var(--md-sys-color-error)]/90 active:text-[var(--md-sys-color-on-error)] focus-visible:ring-[var(--md-sys-color-error)] disabled:bg-transparent disabled:text-[var(--md-sys-color-on-surface)] disabled:text-opacity-[0.38] disabled:hover:bg-transparent disabled:hover:text-[var(--md-sys-color-on-surface)] disabled:active:bg-transparent",
};

const sizeStyles = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-11 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
  // Icon-only: square, same heights as above
  "icon-sm": "h-8 w-8",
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
        // Base
        "relative inline-flex items-center justify-center rounded-full font-medium tracking-[0.01em]",
        "transition-[color,background-color,border-color,box-shadow] duration-[var(--md-sys-motion-duration-short4)] ease-[var(--md-sys-motion-easing-standard)]",
        "motion-reduce:transition-none",
        // Focus ring — only keyboard, not mouse
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "focus-visible:ring-offset-[var(--md-sys-color-surface)]",
        // Disabled cursor
        "disabled:cursor-not-allowed disabled:opacity-50",
        // TV / large display: bigger target
        "min-h-11",
        variantStyles[variant],
        sizeStyles[resolvedSize],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {/* Spinner overlays content while loading so layout doesn't shift */}
      {loading && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner
            size={size === "lg" ? "md" : "sm"}
            // Spinner color inherits from text color via currentColor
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
