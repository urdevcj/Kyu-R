import { forwardRef, useId } from "react";
import { cn } from "@/utils/cn";

const Checkbox = forwardRef(function Checkbox(
  { label, description, error, className, id: externalId, disabled = false, ...props },
  ref
) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={cn("flex min-w-0 items-center gap-3", disabled && "opacity-[0.38]", className)}>
      <label htmlFor={id} className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
      <input
        ref={ref}
        id={id}
        type="checkbox"
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId ?? descriptionId}
        className={cn(
          "h-5 w-5 cursor-pointer appearance-none rounded-[0.1875rem] border-2 border-[var(--md-sys-color-on-surface-variant)] bg-transparent bg-[length:0_0]",
          "checked:border-[var(--md-sys-color-primary)] checked:bg-[var(--md-sys-color-primary)]",
          "checked:bg-[length:0.75rem_0.75rem] checked:bg-center checked:bg-no-repeat",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]",
          "disabled:cursor-not-allowed",
          error && "border-[var(--md-sys-color-error)]"
        )}
        style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%270 0 16 16%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cpath d=%27m3 8 3 3 7-7%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E')" }}
        {...props}
      />
      </label>
      {(label || description || error) && (
        <div className="min-w-0 flex-1 self-center space-y-0.5">
          {label && <label htmlFor={id} className="block cursor-pointer text-sm font-medium text-[var(--md-sys-color-on-surface)]">{label}</label>}
          {description && <p id={descriptionId} className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{description}</p>}
          {error && <p id={errorId} role="alert" className="text-xs text-[var(--md-sys-color-error)]">{error}</p>}
        </div>
      )}
    </div>
  );
});

export default Checkbox;
