import { forwardRef, useId } from "react";
import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: "h-9 px-3 text-sm",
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
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", fullWidth ? "w-full" : "w-fit")}>
      {label && (
        <label
          htmlFor={id}
          className={cn(
            "font-semibold text-[var(--kyu-ink)]",
            labelSizeStyles[size],
            disabled && "cursor-not-allowed opacity-60"
          )}
        >
          {label}
        </label>
      )}

      <div className="group relative flex min-w-0 items-center">
        {leftIcon && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute left-3 flex items-center text-[var(--kyu-muted)] transition-colors duration-200 ease-out",
              !hasError && "group-focus-within:text-[var(--kyu-purple)]",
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
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          className={cn(
            "w-full min-w-0 rounded-[var(--control-radius)] border bg-[var(--kyu-card)] font-medium text-[var(--kyu-ink)] outline-none",
            "placeholder:font-normal placeholder:text-[var(--kyu-muted)]",
            "transition-[color,border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            sizeStyles[size],
            leftIcon && "pl-9",
            rightIcon && "pr-9",
            !hasError && !readOnly && [
              "border-[var(--kyu-border-strong)] shadow-[0_1px_2px_rgb(0_0_0/0.03)]",
              "hover:border-[var(--kyu-purple)]/60 hover:bg-[var(--kyu-purple-soft)]/20",
              "focus:border-[var(--kyu-purple)] focus:bg-[var(--kyu-card)] focus:ring-4 focus:ring-[var(--kyu-purple)]/12 focus:shadow-[0_0_0_1px_var(--kyu-purple)]",
            ],
            hasError && [
              "border-[var(--kyu-error)] bg-[var(--kyu-error)]/[0.025]",
              "focus:border-[var(--kyu-error)] focus:ring-4 focus:ring-[var(--kyu-error)]/10",
            ],
            disabled && [
              "cursor-not-allowed border-[var(--kyu-border)] bg-[var(--color-bg-muted)] opacity-65",
            ],
            readOnly && [
              "cursor-default select-all border-[var(--kyu-border)] bg-[var(--color-bg-muted)]",
              "focus:border-[var(--kyu-border)] focus:ring-0",
            ],
            className
          )}
          {...props}
        />

        {rightIcon && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute right-3 flex items-center text-[var(--kyu-muted)] transition-colors duration-200 ease-out",
              !hasError && "group-focus-within:text-[var(--kyu-purple)]",
              hasError && "text-[var(--kyu-error)]"
            )}
          >
            {rightIcon}
          </span>
        )}
      </div>

      {hasError ? (
        <p id={errorId} role="alert" className={cn("text-xs text-[var(--kyu-error)]", labelSizeStyles[size])}>
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className={cn("text-xs text-[var(--kyu-muted)]", labelSizeStyles[size])}>
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;
