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
    <div className={cn("flex min-w-0 items-center gap-3", disabled && "cursor-not-allowed opacity-55", className)}>
      <label htmlFor={id} className={cn("flex h-11 w-11 shrink-0 items-center justify-center", !disabled && "cursor-pointer")}>
      <span className="relative flex h-5 w-5 items-center justify-center">
      <input
        ref={ref}
        id={id}
        type="checkbox"
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId ?? descriptionId}
        className={cn(
          "peer h-5 w-5 appearance-none rounded-[0.375rem] border-[1.5px] border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] shadow-sm",
          "transition-[background-color,border-color,box-shadow,transform,background-size] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "hover:enabled:border-[var(--kyu-purple)] hover:enabled:bg-[var(--kyu-purple-soft)]",
          "checked:border-[var(--kyu-purple)] checked:bg-[var(--kyu-purple)] checked:shadow-[0_1px_2px_rgba(75,35,130,0.18)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)]",
          "active:enabled:scale-95 disabled:cursor-not-allowed disabled:shadow-none",
          error && "border-[var(--kyu-error)] checked:border-[var(--kyu-error)] checked:bg-[var(--kyu-error)]",
          "motion-reduce:transition-none motion-reduce:transform-none"
        )}
        {...props}
      />
      <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute h-3 w-3 overflow-visible peer-checked:[&>path]:[stroke-dashoffset:0]">
        <path d="m3 8 3 3 7-7" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="16" strokeDasharray="16" strokeDashoffset="16" className="transition-[stroke-dashoffset] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" />
      </svg>
      </span>
      </label>
      {(label || description || error) && (
        <div className="min-w-0 flex-1 self-center space-y-0.5">
          {label && <label htmlFor={id} className={cn("block text-sm font-medium text-[var(--kyu-ink)]", !disabled && "cursor-pointer")}>{label}</label>}
          {description && <p id={descriptionId} className="text-xs text-[var(--kyu-muted)]">{description}</p>}
          {error && <p id={errorId} role="alert" className="text-xs text-[var(--kyu-error)]">{error}</p>}
        </div>
      )}
    </div>
  );
});

export default Checkbox;
