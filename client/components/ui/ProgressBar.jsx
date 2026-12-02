import { cn } from "@/utils/cn";

const sizeStyles = {
  xs: "h-0.5",
  sm: "h-1",
  md: "h-2",
  lg: "h-3",
  xl: "h-4",
};

const radiusStyles = {
  none:  "rounded-none",
  sm:    "rounded-sm",
  full:  "rounded-full",
};

const variantStyles = {
  brand: {
    track: "bg-[var(--md-sys-color-surface-container-highest)]",
    fill:  "bg-[var(--md-sys-color-primary)]",
  },
  success: {
    track: "bg-[var(--md-sys-color-surface-container-highest)]",
    fill:  "bg-[var(--md-sys-color-success)]",
  },
  warning: {
    track: "bg-[var(--md-sys-color-surface-container-highest)]",
    fill:  "bg-[var(--md-sys-color-warning)]",
  },
  error: {
    track: "bg-[var(--md-sys-color-surface-container-highest)]",
    fill:  "bg-[var(--md-sys-color-error)]",
  },
  neutral: {
    track: "bg-[var(--md-sys-color-surface-container-highest)]",
    fill:  "bg-[var(--md-sys-color-outline)]",
  },
  // Adaptive variant — color shifts automatically based on the value
  // relative to the max. Used for the in-game timer bar.
  adaptive: {
    track: "bg-[var(--md-sys-color-surface-container-highest)]",
    fill:  null, // resolved at render time
  },
};

// Returns the fill color class for the adaptive variant based on
// what percentage of the bar remains.
const resolveAdaptiveFill = (value, max) => {
  const pct = max > 0 ? value / max : 0;
  if (pct > 0.5) return "bg-[var(--md-sys-color-primary)]";
  if (pct > 0.25) return "bg-[var(--md-sys-color-warning)]";
  return "bg-[var(--md-sys-color-error)]";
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
  // Clamp to prevent rendering a bar wider than its track.
  const clamped = Math.min(Math.max(value, 0), max);
  const percent = max > 0 ? (clamped / max) * 100 : 0;

  const styles = variantStyles[variant];
  const fillColor =
    variant === "adaptive"
      ? resolveAdaptiveFill(clamped, max)
      : styles.fill;

  const formattedValue =
    valueFormat === "percent"
      ? `${Math.round(percent)}%`
      : valueFormat === "fraction"
      ? `${clamped}/${max}`
      : String(clamped);

  return (
    <div className={cn("flex flex-col gap-1.5 w-full", className)}>
      {/* Label + value row */}
      {(label || showValue) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)] truncate">
              {label}
            </span>
          )}
          {showValue && (
            <span
              aria-hidden="true"
              className="text-xs tabular-nums text-[var(--md-sys-color-on-surface-variant)] shrink-0"
            >
              {formattedValue}
            </span>
          )}
        </div>
      )}

      {/* Track */}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={ariaLabel ?? label ?? "Progress"}
        aria-valuetext={formattedValue}
        className={cn(
          "relative w-full overflow-hidden",
          styles.track,
          sizeStyles[size],
          radiusStyles[radius]
        )}
      >
        {/* Fill */}
        <div
          aria-hidden="true"
          style={{ width: `${percent}%` }}
          className={cn(
            "h-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
            fillColor,
            radiusStyles[radius],
            // Animated shimmer — communicates active progress when
            // the exact value is unknown or slow-moving.
            striped && animated && [
              "bg-[length:1rem_1rem]",
              "bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)]",
              "animate-[progress-stripes_1s_linear_infinite]",
            ],
            // Pulse — for indeterminate active states
            animated && !striped && "animate-pulse"
          )}
        />
      </div>
    </div>
  );
};

export default ProgressBar;