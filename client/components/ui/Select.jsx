import { forwardRef, useId } from "react";
import KyuIcon from "@/components/icons";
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

const ChevronIcon = ({ className }) => <KyuIcon name="chevronDown" className={className} />;

const Select = forwardRef(function Select(
  {
    label,
    hint,
    error,
    size = "md",
    placeholder,
    options = [],
    fullWidth = false,
    disabled = false,
    className,
    id: externalId,
    value,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const hasError = Boolean(error);

  // A placeholder value of "" lets us detect the unselected state for
  // styling — the native select has no visual equivalent of input placeholder.
  const isUnselected = value === "" || value === undefined || value === null;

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
        <select
          ref={ref}
          id={id}
          disabled={disabled}
          value={value}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? errorId : hint ? hintId : undefined
          }
          className={cn(
            // Base — full width to fill the wrapper div
            "w-full appearance-none rounded-[var(--control-radius)] border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] font-medium outline-none text-[var(--kyu-ink)] shadow-sm",
            // Extra right padding so text never slides under the chevron
            "pr-9",
            "transition-[border-color,box-shadow,background-color] duration-150 ease-out",
            // Dark base
            "",
            // Size
            sizeStyles[size],
            // Placeholder color when nothing is selected
            isUnselected
              ? "text-[var(--kyu-muted)]"
              : "text-[var(--kyu-ink)]",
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
            className
          )}
          {...props}
        >
          {placeholder && (
            // Hidden from screen readers when a real value is selected —
            // it only exists to give the unselected state a visible label.
            <option value="" disabled hidden={!isUnselected}>
              {placeholder}
            </option>
          )}

          {options.map((opt) => {
            // Supports both flat string arrays and { value, label } objects.
            const optValue = typeof opt === "string" ? opt : opt.value;
            const optLabel = typeof opt === "string" ? opt : opt.label;
            const optDisabled = typeof opt === "object" && opt.disabled;

            return (
              <option key={optValue} value={optValue} disabled={optDisabled}>
                {optLabel}
              </option>
            );
          })}
        </select>

        {/* Custom chevron replaces the browser's native arrow */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute right-3 flex items-center",
            "text-[var(--kyu-muted)]",
            hasError && "text-[var(--kyu-error)]",
            disabled && "opacity-50"
          )}
        >
          <ChevronIcon className="h-4 w-4" />
        </span>
      </div>

      {hasError ? (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-[var(--kyu-error)]"
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className="text-xs text-[var(--kyu-muted)]"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Select;