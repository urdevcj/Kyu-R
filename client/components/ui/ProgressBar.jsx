import { cn } from "@/utils/cn";

const sizeStyles = {
  xs: "h-1",
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3.5",
  xl: "h-4",
};

const radiusStyles = {
  none: "rounded-none",
  sm: "rounded-sm",
  full: "rounded-full",
};

const variantStyles = {
  brand: {
    track: "bg-[var(--kyu-purple)]/10",
    fill: "bg-[var(--kyu-purple)]",
  },
  success: {
    track: "bg-[var(--kyu-success)]/10",
    fill: "bg-[var(--kyu-success)]",
  },
  warning: {
    track: "bg-[var(--kyu-warning)]/10",
    fill: "bg-[var(--kyu-warning)]",
  },
  error: {
    track: "bg-[var(--kyu-error)]/10",
    fill: "bg-[var(--kyu-error)]",
  },
  neutral: {
    track: "bg-[var(--kyu-border-strong)]/60",
    fill: "bg-[var(--kyu-muted)]",
  },
  adaptive: {
    track: "bg-[var(--kyu-purple)]/10",
    fill: null,
  },
};

const resolveAdaptiveFill = (value, max) => {
  const pct = max > 0 ? value / max : 0;
  if (pct > 0.5) return "bg-[var(--kyu-purple)]";
  if (pct > 0.25) return "bg-[var(--kyu-warning)]";
  return "bg-[var(--kyu-error)]";
};

const ProgressBar = ({
  value = 0,
  max = 100,
  variant = "brand",
  size = "md",
  radius = "full",
  animated = false,
  striped = false,
  label,
  ariaLabel,
  showValue = false,
  valueFormat = "percent",
  className,
}) => {
  const safeMax = Number.isFinite(Number(max)) ? Math.max(0, Number(max)) : 0;
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0;
  const clamped = Math.min(Math.max(numericValue, 0), safeMax);
  const percent = safeMax > 0 ? (clamped / safeMax) * 100 : 0;

  const styles = variantStyles[variant] || variantStyles.brand;
  const fillColor =
    variant === "adaptive"
      ? resolveAdaptiveFill(clamped, safeMax)
      : styles.fill;

  const formattedValue =
    valueFormat === "percent"
      ? `${Math.round(percent)}%`
      : valueFormat === "fraction"
        ? `${clamped}/${safeMax}`
        : String(clamped);

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
      {(label || showValue) && (
        <div className="flex min-w-0 items-center justify-between gap-3">
          {label ? (
            <span className="min-w-0 truncate text-sm font-medium leading-5 text-[var(--kyu-ink)]">
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue && (
            <span
              aria-hidden="true"
              className="shrink-0 rounded-full bg-[var(--kyu-purple-soft)] px-2.5 py-1 text-xs font-semibold leading-none tabular-nums text-[var(--kyu-purple)]"
            >
              {formattedValue}
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={ariaLabel ?? label ?? "Progress"}
        aria-valuetext={formattedValue}
        className={cn(
          "relative isolate w-full overflow-hidden",
          styles.track,
          sizeStyles[size] || sizeStyles.md,
          radiusStyles[radius] || radiusStyles.full
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "relative h-full overflow-hidden",
            "transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            fillColor,
            radiusStyles[radius] || radiusStyles.full
          )}
          style={{ width: `${percent}%` }}
        >
          {animated && striped && (
            <span
              className="pointer-events-none absolute inset-0 kyu-progress-stripes"
              aria-hidden="true"
            />
          )}
          {animated && !striped && percent > 0 && (
            <span
              className="pointer-events-none absolute inset-0 kyu-progress-sheen"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;
