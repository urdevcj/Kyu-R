import { forwardRef, useId } from "react";
import { cn } from "@/utils/cn";

const labelSizeStyles = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
};

const textSizeStyles = {
  sm: "text-sm px-3 py-2",
  md: "text-sm px-4 py-3",
  lg: "text-base px-4 py-3",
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

  // Character count is display-only — enforcement happens server-side via Zod.
  // We derive it from value if controlled, otherwise leave it undefined.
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
    <div className={cn("flex flex-col gap-1.5", fullWidth ? "w-full" : "w-fit")}>
      {(label || (showCount && maxLength)) && (
        <div className="flex items-baseline justify-between gap-2">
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

          {showCount && maxLength && (
            <span
              aria-live="polite"
              aria-atomic="true"
              className={cn(
                "shrink-0 tabular-nums transition-colors duration-150",
                labelSizeStyles[size],
                // Neutral until approaching limit
                !isNearLimit && "text-[var(--kyu-muted)]",
                // Warning band: 85–99%
                isNearLimit && !isAtLimit &&
                  "text-[var(--color-warning)]",
                // At or over limit
                isAtLimit && "font-medium text-[var(--kyu-error)]"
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
        aria-describedby={
          hasError ? errorId : hint ? hintId : undefined
        }
        className={cn(
          // Base
          "w-full rounded-[var(--control-radius)] border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] font-medium text-[var(--kyu-ink)] outline-none shadow-sm",
          "placeholder:text-[var(--kyu-muted)] leading-relaxed",
          "transition-[border-color,box-shadow,background-color] duration-150 ease-out",
          // Dark mode base
          "",
          // Size
          textSizeStyles[size],
          // Resize
          resizeClass,
          // Min height so an empty textarea is never a sliver
          "min-h-[5rem]",
          // Default border + hover
          !hasError && [
            "border-[var(--kyu-border-strong)]",
            "hover:border-[var(--kyu-ink)]",
          ],
          // Focus
          !hasError && [
            "focus:border-[var(--kyu-purple)] focus:ring-2 focus:ring-[var(--kyu-purple)]/20",
            "",
          ],
          // Error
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
          // Read-only
          readOnly && [
            "cursor-default",
            "bg-[var(--color-bg-muted)]",
            "border-[var(--kyu-border-strong)]",
            "focus:border-[var(--kyu-border-strong)] focus:ring-0",
          ],
          className
        )}
        {...props}
      />

      {hasError ? (
        <p
          id={errorId}
          role="alert"
          className={cn("text-xs text-[var(--kyu-error)]")}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className={cn("text-xs text-[var(--kyu-muted)]")}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Textarea;