
import { forwardRef } from "react";
import { cn } from "@/utils/cn";
import Spinner from "@/components/ui/Spinner";

const variantStyles = {
  primary:
    "bg-brand-gradient text-white shadow-sm shadow-fuchsia-900/10 hover:bg-brand-gradient-hover hover:shadow-md hover:shadow-fuchsia-900/15 active:brightness-95 focus-visible:ring-brand disabled:bg-neutral-300 disabled:bg-none disabled:text-neutral-500 disabled:shadow-none dark:disabled:bg-neutral-700 dark:disabled:text-neutral-500",
  secondary:
    "border border-fuchsia-300/80 bg-white text-brand hover:border-fuchsia-400 hover:bg-brand-subtle active:bg-brand-subtle-active focus-visible:ring-brand disabled:border-neutral-300 disabled:bg-transparent disabled:text-neutral-400 dark:border-fuchsia-800 dark:bg-transparent dark:hover:bg-fuchsia-950/30 dark:disabled:border-neutral-600 dark:disabled:text-neutral-500",
  ghost:
    "bg-transparent text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200 focus-visible:ring-neutral-400 disabled:text-neutral-400 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:active:bg-neutral-700 dark:disabled:text-neutral-600",
  destructive:
    "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-500 disabled:bg-neutral-300 disabled:text-neutral-500 dark:disabled:bg-neutral-700 dark:disabled:text-neutral-500",
  "destructive-ghost":
    "bg-transparent text-red-600 hover:bg-red-50 active:bg-red-100 focus-visible:ring-red-500 disabled:text-neutral-400 dark:text-red-400 dark:hover:bg-red-950 dark:active:bg-red-900 dark:disabled:text-neutral-600",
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
        "relative inline-flex items-center justify-center rounded-xl font-semibold tracking-[-0.01em]",
        "transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out",
        "active:scale-[0.985] motion-reduce:transform-none",
        // Focus ring — only keyboard, not mouse
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        "focus-visible:ring-offset-white dark:focus-visible:ring-offset-neutral-900",
        // Disabled cursor
        "disabled:cursor-not-allowed",
        // TV / large display: bigger target
        "lg:min-h-[44px] xl:min-h-[56px]",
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
          sizeStyles[resolvedSize].includes("gap") ? "" : "gap-2",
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
