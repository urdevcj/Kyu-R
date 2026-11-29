import { forwardRef, useId } from "react";
import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: "h-8 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-4 text-base",
};

const labelSizeStyles = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
};

const Input = forwardRef(function Input(
  {
    label,
    hint,
    error,
    size = "md",
    leftIcon,
    rightIcon,
    fullWidth = false,
    disabled = false,
    readOnly = false,
    className,
    id: externalId,
    ...props
  },
  ref
) {
  // Stable generated id so label and input are always associated,
  // even when the caller doesn't pass one.
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const hasError = Boolean(error);
  const hasAddon = Boolean(leftIcon) || Boolean(rightIcon);

  return (
    <div className={cn("flex flex-col gap-1.5", fullWidth ? "w-full" : "w-fit")}>
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "font-medium text-neutral-700 dark:text-neutral-300",
            labelSizeStyles[size],
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-3 flex items-center text-neutral-400 dark:text-neutral-500",
              hasError && "text-red-400 dark:text-red-500"
            )}
          >
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={id}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? errorId : hint ? hintId : undefined
          }
          className={cn(
            // Base
            "w-full rounded-[var(--md-sys-shape-corner-extra-small)] border border-[var(--md-sys-color-outline)] bg-transparent font-normal text-[var(--md-sys-color-on-surface)] outline-none",
            "placeholder:text-[var(--md-sys-color-on-surface-variant)]",
            "transition-[border-color,box-shadow] duration-[var(--md-sys-motion-duration-short3)] ease-[var(--md-sys-motion-easing-standard)]",
            // Dark mode base
            "",
            // Size
            sizeStyles[size],
            // Icon padding adjustments
            leftIcon && "pl-9",
            rightIcon && "pr-9",
            // Default border + hover
            !hasError && [
              "border-neutral-200 dark:border-neutral-700",
              "hover:border-neutral-300 dark:hover:border-neutral-600",
            ],
            // Focus
            !hasError && [
              "focus:border-brand focus:ring-2 focus:ring-fuchsia-500/15",
              "dark:focus:border-brand dark:focus:ring-fuchsia-400/20",
            ],
            // Error state
            hasError && [
              "border-red-500 dark:border-red-500",
              "focus:border-red-500 focus:ring-2 focus:ring-red-500/20",
            ],
            // Disabled
            disabled && [
              "cursor-not-allowed opacity-50",
              "bg-neutral-50 dark:bg-neutral-800",
              "border-neutral-200 dark:border-neutral-700",
            ],
            // Read-only: visually distinct but not faded like disabled
            readOnly && [
              "cursor-default select-all",
              "bg-neutral-50 dark:bg-neutral-800",
              "border-neutral-200 dark:border-neutral-700",
              "focus:border-[var(--md-sys-color-outline)] focus:ring-0",
            ],
            className
          )}
          {...props}
        />

        {rightIcon && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-3 flex items-center text-neutral-400 dark:text-neutral-500",
              hasError && "text-red-400 dark:text-red-500"
            )}
          >
            {rightIcon}
          </span>
        )}
      </div>

      {/* Error takes priority over hint when both are present */}
      {hasError ? (
        <p
          id={errorId}
          role="alert"
          className={cn("text-xs text-red-600 dark:text-red-400", labelSizeStyles[size])}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className={cn("text-xs text-neutral-500 dark:text-neutral-500", labelSizeStyles[size])}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;