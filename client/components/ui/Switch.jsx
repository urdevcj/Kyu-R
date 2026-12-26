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
            "border-[var(--kyu-border-strong)] bg-[var(--color-bg-muted)]",
            "transition-[background-color,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            "peer-checked:border-[var(--kyu-purple)] peer-checked:bg-[var(--kyu-purple)]",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--kyu-purple)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--kyu-card)]",
            "peer-disabled:opacity-40"
          )}
        />

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-1 top-1/2 z-[1] h-4 w-4 -translate-y-1/2 rounded-full",
            "bg-[var(--kyu-border-strong)] shadow-sm",
            "transform-gpu transition-[left,right,width,height,background-color,transform] duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transform-none motion-reduce:transition-none",
            "peer-checked:left-auto peer-checked:right-1 peer-checked:h-6 peer-checked:w-6 peer-checked:bg-[#fff]",
            "peer-active:scale-95",
            "peer-disabled:opacity-40"
          )}
        />

        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute left-[-0.5rem] top-1/2 z-0 h-10 w-10 -translate-y-1/2 rounded-full",
            "bg-[var(--kyu-ink)] opacity-0 transition-opacity duration-200 ease-out motion-reduce:transition-none",
            "peer-hover:opacity-[0.08] peer-focus-visible:opacity-[0.10] peer-active:opacity-[0.10]",
            "peer-checked:left-auto peer-checked:-right-1 peer-checked:bg-[var(--kyu-purple)]",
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
