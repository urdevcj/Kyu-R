import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const variantStyles = {
  // Neutral — generic status labels, room visibility, quiz state
  default: {
    solid:
      "bg-[var(--color-bg-muted)] text-[var(--kyu-ink)]",
    subtle:
      "bg-transparent text-[var(--kyu-muted)] border border-[var(--kyu-border)]",
  },
  // Brand — active states, selected items, featured content
  brand: {
    solid:
      "bg-[var(--kyu-purple)] text-[#fff]",
    subtle:
      "bg-[var(--kyu-purple-soft)] text-[var(--kyu-ink)] border border-transparent",
  },
  // Success — correct answers, published status, active sessions
  success: {
    solid:
      "bg-[var(--kyu-success)] text-[#fff]",
    subtle:
      "bg-[var(--kyu-teal-soft)] text-[var(--kyu-ink)] border border-transparent",
  },
  // Error — incorrect answers, failed states, destructive flags
  error: {
    solid:
      "bg-[var(--kyu-error)] text-[#fff]",
    subtle:
      "bg-[var(--kyu-coral-soft)] text-[var(--kyu-ink)] border border-transparent",
  },
  // Warning — approaching limits, soft validation flags, reconnecting
  warning: {
    solid:
      "bg-[var(--kyu-warning)] text-[#fff]",
    subtle:
      "bg-[var(--color-warning-bg)] text-[var(--kyu-ink)] border border-transparent",
  },
  // Info — informational, role labels, game mode indicators
  info: {
    solid:
      "bg-[var(--kyu-blue)] text-[#fff]",
    subtle:
      "bg-[var(--kyu-blue-soft)] text-[var(--kyu-ink)] border border-transparent",
  },
};

const sizeStyles = {
  sm: "text-[0.625rem] font-semibold px-1.5 py-0.5 gap-1",
  md: "text-xs font-semibold px-2 py-0.5 gap-1.5",
  lg: "text-sm font-medium px-2.5 py-1 gap-2",
};

const dotStyles = {
  default: "bg-[var(--kyu-border-strong)]",
  brand:   "bg-[var(--kyu-purple)]",
  success: "bg-[var(--kyu-success)]",
  error:   "bg-[var(--kyu-error)]",
  warning: "bg-[var(--kyu-warning)]",
  info:    "bg-[var(--kyu-blue)]",
};

const Badge = ({
  variant = "default",
  style = "subtle",
  size = "md",
  dot = false,
  pulse = false,
  icon,
  removable = false,
  onRemove,
  className,
  children,
}) => {
  const styles = variantStyles[variant]?.[style] ?? variantStyles.default.subtle;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full leading-none whitespace-nowrap font-medium",
        styles,
        sizeStyles[size],
        className
      )}
    >
      {/* Status dot — used for presence indicators and live states */}
      {dot && (
        <span
          aria-hidden="true"
          className={cn(
            "shrink-0 rounded-full",
            size === "sm" ? "h-1.5 w-1.5" : size === "lg" ? "h-2.5 w-2.5" : "h-2 w-2",
            dotStyles[variant],
            // Pulse animation for genuinely live states — active session,
            // reconnecting, player connected. Not decorative.
            pulse && "animate-pulse"
          )}
        />
      )}

      {/* Optional leading icon */}
      {icon && !dot && (
        <span
          aria-hidden="true"
          className={cn(
            "shrink-0",
            size === "sm" ? "h-3 w-3" : size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5"
          )}
        >
          {icon}
        </span>
      )}

      {children && <span>{children}</span>}

      {/* Remove button — used in language tag and subject tag editors */}
      {removable && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          aria-label={`Remove ${typeof children === "string" ? children : "item"}`}
          className={cn(
            "shrink-0 rounded-full p-0.5 -mr-0.5",
            "hover:bg-[var(--kyu-ink)]/10",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current",
            "transition-colors duration-100"
          )}
        >
          <KyuIcon name="close" className={size === "sm" ? "h-2.5 w-2.5" : size === "lg" ? "h-3.5 w-3.5" : "h-3 w-3"} />
        </button>
      )}
    </span>
  );
};

export default Badge;