import { forwardRef, useId } from "react";
import { cn } from "@/utils/cn";

const labelSizeStyles = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
};

const textSizeStyles = {
  sm: "text-sm px-3 py-2.5",
  md: "text-sm px-4 py-3",
  lg: "text-base px-4 py-3.5",
};

const Textarea = forwardRef(function Textarea(
  {
    label,
    hint,
    error,
    size = "md",
    maxLength,
    showCount = false,
    resize = "vertical",
    fullWidth = false,
    disabled = false,
    readOnly = false,
    className,
    id: externalId,
    value,
    defaultValue,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const hasError = Boolean(error);

  // The count is derived from controlled values; uncontrolled fields start at zero.
  const currentLength = typeof value === "string" ? value.length : undefined;
  const isNearLimit =
    showCount && maxLength && currentLength !== undefined
      ? currentLength >= maxLength * 0.85
      : false;
  const isAtLimit =
    showCount && maxLength && currentLength !== undefined
      ? currentLength >= maxLength
      : false;

  const resizeClass = {
    none: "resize-none",
    vertical: "resize-y",
    both: "resize",
  }[resize] ?? "resize-y";

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", fullWidth ? "w-full" : "w-fit")}>
      {(label || (showCount && maxLength)) && (
        <div className="flex items-baseline justify-between gap-2">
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

          {showCount && maxLength && (
            <span
              aria-live="polite"
              aria-atomic="true"
              className={cn(
                "shrink-0 tabular-nums transition-colors duration-150",
                labelSizeStyles[size],
                !isNearLimit && "text-[var(--kyu-muted)]",
                isNearLimit && !isAtLimit && "text-[var(--color-warning)]",
                isAtLimit && "font-semibold text-[var(--kyu-error)]"
              )}
            >
              {currentLength ?? 0}/{maxLength}
            </span>
          )}
        </div>
      )}

      <textarea
        ref={ref}
        id={id}
        disabled={disabled}
        readOnly={readOnly}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : hint ? hintId : undefined}
        className={cn(
          "w-full min-w-0 rounded-[var(--control-radius)] border bg-[var(--kyu-card)] font-medium leading-relaxed text-[var(--kyu-ink)] outline-none",
          "placeholder:font-normal placeholder:text-[var(--kyu-muted)]",
          "transition-[color,border-color,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
          textSizeStyles[size],
          resizeClass,
          "min-h-[6rem]",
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
            "cursor-default border-[var(--kyu-border)] bg-[var(--color-bg-muted)]",
            "focus:border-[var(--kyu-border)] focus:ring-0",
          ],
          className
        )}
        {...props}
      />

      {hasError ? (
        <p id={errorId} role="alert" className="text-xs text-[var(--kyu-error)]">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-[var(--kyu-muted)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Textarea;
