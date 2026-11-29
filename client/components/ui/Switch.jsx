import { forwardRef, useId } from "react";
import { cn } from "@/utils/cn";

const Switch = forwardRef(function Switch(
  { label, description, className, id: externalId, checked, defaultChecked, disabled = false, ...props },
  ref
) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const descriptionId = description ? `${id}-description` : undefined;

  return (
    <label htmlFor={id} className={cn("inline-flex min-w-0 items-center gap-3", disabled && "cursor-not-allowed opacity-[0.38]", className)}>
      <span className="relative inline-flex h-8 w-[3.25rem] shrink-0 items-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          aria-describedby={descriptionId}
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          {...props}
        />
        <span className="absolute inset-0 rounded-full border-2 border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-highest)] transition-colors duration-[var(--md-sys-motion-duration-short4)] peer-checked:border-[var(--md-sys-color-primary)] peer-checked:bg-[var(--md-sys-color-primary)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--md-sys-color-primary)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--md-sys-color-surface)]" />
        <span className="pointer-events-none absolute left-1 top-1 h-5 w-5 rounded-full bg-[var(--md-sys-color-outline)] shadow-sm transition-[transform,width,height,background-color] duration-[var(--md-sys-motion-duration-short4)] peer-checked:left-auto peer-checked:right-1 peer-checked:h-6 peer-checked:w-6 peer-checked:bg-[var(--md-sys-color-on-primary)]" />
      </span>
      {(label || description) && (
        <span className="min-w-0">
          {label && <span className="block text-sm font-medium text-[var(--md-sys-color-on-surface)]">{label}</span>}
          {description && <span id={descriptionId} className="block text-xs text-[var(--md-sys-color-on-surface-variant)]">{description}</span>}
        </span>
      )}
    </label>
  );
});

export default Switch;
