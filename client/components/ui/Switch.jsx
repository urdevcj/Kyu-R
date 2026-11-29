import { forwardRef, useId } from "react";
import { cn } from "@/utils/cn";

const Switch = forwardRef(function Switch(
  {
    label,
    description,
    className,
    id: externalId,
    checked,
    defaultChecked,
    disabled = false,
    ...inputProps
  },
  ref
) {
  const generatedId = useId();
  const id = externalId ?? generatedId;
  const descriptionId = description ? `${id}-description` : undefined;
  const describedBy = [descriptionId, inputProps["aria-describedby"]]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <span className="relative inline-flex h-12 w-[3.25rem] shrink-0 items-center justify-center">
        <input
          {...inputProps}
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          aria-describedby={describedBy}
          className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer appearance-none rounded-full opacity-0 disabled:cursor-not-allowed"
        />

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 rounded-full border-2",
            "border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-highest)]",
            "transition-[background-color,border-color,box-shadow] duration-[var(--md-sys-motion-duration-short4)]",
            "peer-checked:border-[var(--md-sys-color-primary)] peer-checked:bg-[var(--md-sys-color-primary)]",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--md-sys-color-primary)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--md-sys-color-surface)]",
            "peer-disabled:opacity-40"
          )}
        />

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-1 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 rounded-full",
            "bg-[var(--md-sys-color-outline)] shadow-sm",
            "transition-[left,right,width,height,background-color,transform] duration-[var(--md-sys-motion-duration-short4)]",
            "peer-checked:left-auto peer-checked:right-1 peer-checked:h-6 peer-checked:w-6 peer-checked:bg-[var(--md-sys-color-on-primary)]",
            "peer-active:h-7 peer-active:w-7",
            "peer-disabled:opacity-40"
          )}
        />

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-[-0.5rem] top-1/2 z-0 h-10 w-10 -translate-y-1/2 rounded-full",
            "bg-[var(--md-sys-color-on-surface)] opacity-0 transition-opacity duration-[var(--md-sys-motion-duration-short3)]",
            "peer-hover:opacity-[0.08] peer-focus-visible:opacity-[0.10] peer-active:opacity-[0.10]",
            "peer-checked:left-auto peer-checked:-right-1 peer-checked:bg-[var(--md-sys-color-primary)]",
            "peer-disabled:hidden"
          )}
        />
      </span>

      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label
              htmlFor={id}
              className={cn(
                "block cursor-pointer text-sm font-medium leading-5 text-[var(--md-sys-color-on-surface)]",
                disabled && "cursor-not-allowed"
              )}
            >
              {label}
            </label>
          )}
          {description && (
            <p
              id={descriptionId}
              className="mt-0.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]"
            >
              {description}
            </p>
          )}
        </div>
      )}
    </div>
  );
});

export default Switch;
