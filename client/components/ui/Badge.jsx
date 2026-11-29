import { cn } from "@/utils/cn";

const variantStyles = {
  // Neutral — generic status labels, room visibility, quiz state
  default: {
    solid:
      "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
    subtle:
      "bg-neutral-50 text-neutral-600 border border-neutral-200 dark:bg-neutral-900 dark:text-neutral-400 dark:border-neutral-700",
  },
  // Brand — active states, selected items, featured content
  brand: {
    solid:
      "bg-brand-gradient text-white shadow-sm shadow-fuchsia-900/10",
    subtle:
      "bg-gradient-to-r from-pink-50 via-fuchsia-50 to-violet-50 text-fuchsia-800 border border-fuchsia-200/80 dark:from-pink-950/35 dark:via-fuchsia-950/35 dark:to-violet-950/35 dark:text-fuchsia-200 dark:border-fuchsia-800/60",
  },
  // Success — correct answers, published status, active sessions
  success: {
    solid:
      "bg-emerald-600 text-white dark:bg-emerald-500",
    subtle:
      "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-800",
  },
  // Error — incorrect answers, failed states, destructive flags
  error: {
    solid:
      "bg-red-600 text-white dark:bg-red-500",
    subtle:
      "bg-red-50 text-red-700 border border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800",
  },
  // Warning — approaching limits, soft validation flags, reconnecting
  warning: {
    solid:
      "bg-amber-500 text-white dark:bg-amber-400 dark:text-neutral-900",
    subtle:
      "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950 dark:text-amber-400 dark:border-amber-800",
  },
  // Info — informational, role labels, game mode indicators
  info: {
    solid:
      "bg-blue-600 text-white dark:bg-blue-500",
    subtle:
      "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800",
  },
};

const sizeStyles = {
  sm: "text-[10px] font-semibold px-1.5 py-0.5 gap-1",
  md: "text-xs font-semibold px-2 py-0.5 gap-1.5",
  lg: "text-sm font-medium px-2.5 py-1 gap-2",
};

const dotStyles = {
  default: "bg-neutral-400 dark:bg-neutral-500",
  brand:   "bg-gradient-to-r from-pink-500 to-violet-600",
  success: "bg-emerald-500 dark:bg-emerald-400",
  error:   "bg-red-500 dark:bg-red-400",
  warning: "bg-amber-500 dark:bg-amber-400",
  info:    "bg-blue-500 dark:bg-blue-400",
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
            "hover:bg-black/10 dark:hover:bg-white/10",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-current",
            "transition-colors duration-100"
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
            className={
              size === "sm" ? "h-2.5 w-2.5" : size === "lg" ? "h-3.5 w-3.5" : "h-3 w-3"
            }
          >
            <path d="M2 2l8 8M10 2L2 10" />
          </svg>
        </button>
      )}
    </span>
  );
};

export default Badge;