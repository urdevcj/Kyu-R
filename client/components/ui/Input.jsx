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
            "font-medium text-[var(--kyu-muted)]",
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
              "pointer-events-none absolute left-3 flex items-center text-[var(--kyu-muted)]",
              hasError && "text-[var(--kyu-error)]"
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
            "w-full rounded-[var(--control-radius)] border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] font-medium text-[var(--kyu-ink)] outline-none shadow-sm",
            "placeholder:text-[var(--kyu-muted)]",
            "transition-[border-color,box-shadow,background-color] duration-150 ease-out",
            // Dark mode base
            "",
            // Size
            sizeStyles[size],
            // Icon padding adjustments
            leftIcon && "pl-9",
            rightIcon && "pr-9",
            // Default border + hover
            !hasError && [
              "border-[var(--kyu-border-strong)]",
              "hover:border-[var(--kyu-ink)]",
            ],
            // Focus
            !hasError && [
              "focus:border-[var(--kyu-purple)] focus:ring-2 focus:ring-[var(--kyu-purple)]/20",
              ""
            ],
            // Error state
            hasError && [
              "border-[var(--kyu-error)]",
              "focus:border-[var(--kyu-error)] focus:ring-1 focus:ring-[var(--kyu-error)]",
            ],
            // Disabled
            disabled && [
              "cursor-not-allowed opacity-50",
              "bg-[var(--color-bg-muted)]",
              "border-[var(--kyu-border-strong)]",
            ],
            // Read-only: visually distinct but not faded like disabled
            readOnly && [
              "cursor-default select-all",
              "bg-[var(--color-bg-muted)]",
              "border-[var(--kyu-border-strong)]",
              "focus:border-[var(--kyu-border-strong)] focus:ring-0",
            ],
            className
          )}
          {...props}
        />

        {rightIcon && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-3 flex items-center text-[var(--kyu-muted)]",
              hasError && "text-[var(--kyu-error)]"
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
          className={cn("text-xs text-[var(--kyu-error)]", labelSizeStyles[size])}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className={cn("text-xs text-[var(--kyu-muted)]", labelSizeStyles[size])}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;