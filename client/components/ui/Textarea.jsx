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
                "font-medium text-neutral-700 dark:text-neutral-300",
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
                !isNearLimit && "text-neutral-400 dark:text-neutral-600",
                // Warning band: 85–99%
                isNearLimit && !isAtLimit &&
                  "text-amber-600 dark:text-amber-400",
                // At or over limit
                isAtLimit && "font-medium text-red-600 dark:text-red-400"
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
          "w-full rounded-xl border border-neutral-200 bg-white font-normal text-neutral-900 outline-none shadow-sm shadow-neutral-900/[0.02]",
          "placeholder:text-neutral-400 leading-relaxed",
          "transition-colors duration-150",
          // Dark mode base
          "dark:bg-neutral-900 dark:text-neutral-100 dark:placeholder:text-neutral-600",
          // Size
          textSizeStyles[size],
          // Resize
          resizeClass,
          // Min height so an empty textarea is never a sliver
          "min-h-[80px]",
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
          // Error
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
          // Read-only
          readOnly && [
            "cursor-default",
            "bg-neutral-50 dark:bg-neutral-800",
            "border-neutral-200 dark:border-neutral-700",
            "focus:border-neutral-200 focus:ring-0",
          ],
          className
        )}
        {...props}
      />

      {hasError ? (
        <p
          id={errorId}
          role="alert"
          className={cn("text-xs text-red-600 dark:text-red-400")}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className={cn("text-xs text-neutral-500 dark:text-neutral-500")}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Textarea;