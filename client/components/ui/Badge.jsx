import { cn } from "@/utils/cn";

const variantStyles = {
  // Neutral — generic status labels, room visibility, quiz state
  default: {
    solid:
      "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface)]",
    subtle:
      "bg-transparent text-[var(--md-sys-color-on-surface-variant)] border border-[var(--md-sys-color-outline-variant)]",
  },
  // Brand — active states, selected items, featured content
  brand: {
    solid:
      "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]",
    subtle:
      "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-transparent",
  },
  // Success — correct answers, published status, active sessions
  success: {
    solid:
      "bg-[#15803d] text-white",
    subtle:
      "bg-[#e8f5eb] text-[#14532d] border border-[#b8dfc2] dark:bg-[#123522] dark:text-[#a7e0b8] dark:border-[#285c3c]",
  },
  // Error — incorrect answers, failed states, destructive flags
  error: {
    solid:
      "bg-[var(--md-sys-color-error)] text-[var(--md-sys-color-on-error)]",
    subtle:
      "bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)] border border-transparent",
  },
  // Warning — approaching limits, soft validation flags, reconnecting
  warning: {
    solid:
      "bg-[#8a5700] text-white dark:bg-[#f5c46b] dark:text-[#302000]",
    subtle:
      "bg-[#ffefc2] text-[#624000] border border-[#e8d49a] dark:bg-[#493817] dark:text-[#f5d38b] dark:border-[#70551f]",
  },
  // Info — informational, role labels, game mode indicators
  info: {
    solid:
      "bg-[#245b9e] text-white dark:bg-[#8db9f1] dark:text-[#102b4a]",
    subtle:
      "bg-[#e8f1ff] text-[#173d70] border border-[#c4d8f5] dark:bg-[#142b48] dark:text-[#b4d2fa] dark:border-[#31547c]",
  },
};

const sizeStyles = {
  sm: "text-[0.625rem] font-semibold px-1.5 py-0.5 gap-1",
  md: "text-xs font-semibold px-2 py-0.5 gap-1.5",
  lg: "text-sm font-medium px-2.5 py-1 gap-2",
};

const dotStyles = {
  default: "bg-neutral-400 dark:bg-neutral-500",
  brand:   "bg-[var(--md-sys-color-primary)]",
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