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
            "font-medium text-[var(--md-sys-color-on-surface-variant)]",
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
              "pointer-events-none absolute left-3 flex items-center text-[var(--md-sys-color-on-surface-variant)]",
              hasError && "text-[var(--md-sys-color-error)]"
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
              "border-[var(--md-sys-color-outline)]",
              "hover:border-[var(--md-sys-color-on-surface)]",
            ],
            // Focus
            !hasError && [
              "focus:border-[var(--md-sys-color-primary)] focus:ring-1 focus:ring-[var(--md-sys-color-primary)]",
              ""
            ],
            // Error state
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
            // Read-only: visually distinct but not faded like disabled
            readOnly && [
              "cursor-default select-all",
              "bg-[var(--md-sys-color-surface-container)]",
              "border-[var(--md-sys-color-outline)]",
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
              "pointer-events-none absolute right-3 flex items-center text-[var(--md-sys-color-on-surface-variant)]",
              hasError && "text-[var(--md-sys-color-error)]"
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
          className={cn("text-xs text-[var(--md-sys-color-error)]", labelSizeStyles[size])}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={hintId}
          className={cn("text-xs text-[var(--md-sys-color-on-surface-variant)]", labelSizeStyles[size])}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;