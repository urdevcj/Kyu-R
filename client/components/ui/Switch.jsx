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
      <span className="relative inline-flex h-12 w-12 shrink-0 items-center justify-center">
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
            "pointer-events-none absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 rounded-full border-2",
            "border-[var(--kyu-border-strong)] bg-[var(--color-bg-muted)]",
            "transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            "peer-hover:border-[var(--kyu-purple)]/70 peer-hover:bg-[var(--kyu-purple-soft)]/40",
            "peer-checked:border-[var(--kyu-purple)] peer-checked:bg-[var(--kyu-purple)] peer-checked:peer-hover:bg-[var(--kyu-purple-hover)]",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--kyu-purple)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--kyu-card)]",
            "peer-disabled:border-[var(--kyu-border)] peer-disabled:bg-[var(--color-bg-muted)] peer-disabled:opacity-50"
          )}
        />

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-1 top-1/2 z-[1] h-5 w-5 -translate-y-1/2 rounded-full",
            "bg-white shadow-[0_1px_3px_rgb(0_0_0/0.18),0_1px_2px_rgb(0_0_0/0.12)]",
            "transform-gpu transition-[transform,background-color,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
            "peer-checked:translate-x-6",
            "peer-hover:scale-105 peer-active:scale-95 peer-checked:peer-hover:scale-105",
            "motion-reduce:transform-none motion-reduce:transition-none",
            "peer-disabled:shadow-none peer-disabled:opacity-60"
          )}
        />
      </span>

      {(label || description) && (
        <div className="min-w-0">
          {label && (
            <label
              htmlFor={id}
              className={cn(
                "block cursor-pointer text-sm font-medium leading-5 text-[var(--kyu-ink)]",
                disabled && "cursor-not-allowed opacity-60"
              )}
            >
              {label}
            </label>
          )}
          {description && (
            <p
              id={descriptionId}
              className="mt-0.5 text-xs leading-relaxed text-[var(--kyu-muted)]"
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
