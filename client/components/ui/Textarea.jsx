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
                "font-medium text-[var(--md-sys-color-on-surface-variant)]",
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
                !isNearLimit && "text-[var(--md-sys-color-on-surface-variant)]",
                // Warning band: 85–99%
                isNearLimit && !isAtLimit &&
                  "text-[var(--color-warning)]",
                // At or over limit
                isAtLimit && "font-medium text-[var(--md-sys-color-error)]"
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
          "w-full rounded-[var(--md-sys-shape-corner-extra-small)] border border-[var(--md-sys-color-outline)] bg-transparent font-normal text-[var(--md-sys-color-on-surface)] outline-none",
          "placeholder:text-[var(--md-sys-color-on-surface-variant)] leading-relaxed",
          "transition-[border-color,box-shadow] duration-[var(--md-sys-motion-duration-short3)] ease-[var(--md-sys-motion-easing-standard)]",
          // Dark mode base
          "",
          // Size
          textSizeStyles[size],
          // Resize
          resizeClass,
          // Min height so an empty textarea is never a sliver
          "min-h-[80px]",
          // Default border + hover
          !hasError && [
            "border-[var(--md-sys-color-outline)]",
            "hover:border-[var(--md-sys-color-on-surface)]",
          ],
          // Focus
          !hasError && [
            "focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]",
            "",
          ],
          // Error
          hasError && [
            "border-[var(--md-sys-color-error)]",
            "focus:border-[var(--md-sys-color-error)] focus:ring-1 focus:ring-[var(--md-sys-color-error)]",
          ],
          // Disabled
          disabled && [
            "cursor-not-allowed opacity-50",
            "bg-[var(--md-sys-color-surface-container)]",
            "border-[var(--md-sys-color-outline)]",
          ],
          // Read-only
          readOnly && [
            "cursor-default",
            "bg-[var(--md-sys-color-surface-container)]",
            "border-[var(--md-sys-color-outline)]",
            "focus:border-[var(--md-sys-color-outline)] focus:ring-0",
          ],
          className
        )}
        {...props}
      />

      {hasError ? (
        <p
          id={errorId}
          role="alert"
          className={cn("text-xs text-[var(--md-sys-color-error)]")}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className={cn("text-xs text-[var(--md-sys-color-on-surface-variant)]")}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Textarea;