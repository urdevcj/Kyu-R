import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const variantStyles = {
  default: {
    solid: "border border-[var(--kyu-border-strong)] bg-[var(--color-bg-muted)] text-[var(--kyu-ink)]",
    subtle: "border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] text-[var(--kyu-muted)]",
  },
  brand: {
    solid: "border border-[var(--kyu-purple)] bg-[var(--kyu-purple)] text-white",
    subtle: "border border-[var(--kyu-purple)]/15 bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]",
  },
  success: {
    solid: "border border-[var(--kyu-success)] bg-[var(--kyu-success)] text-white",
    subtle: "border border-[var(--kyu-teal)]/20 bg-[var(--kyu-teal-soft)] text-[var(--kyu-teal)]",
  },
  error: {
    solid: "border border-[var(--kyu-error)] bg-[var(--kyu-error)] text-white",
    subtle: "border border-[var(--kyu-error)]/15 bg-[var(--kyu-coral-soft)] text-[var(--kyu-error)]",
  },
  warning: {
    solid: "border border-[var(--kyu-warning)] bg-[var(--kyu-warning)] text-[var(--kyu-gold-ink)]",
    subtle: "border border-[var(--kyu-warning)]/20 bg-[var(--color-warning-bg)] text-[var(--kyu-gold-ink)]",
  },
  info: {
    solid: "border border-[var(--kyu-blue)] bg-[var(--kyu-blue)] text-white",
    subtle: "border border-[var(--kyu-blue)]/15 bg-[var(--kyu-blue-soft)] text-[var(--kyu-blue)]",
  },
};

const sizeStyles = {
  sm: "min-h-6 px-2 py-1 text-[0.6875rem] font-bold gap-1",
  md: "min-h-7 px-2.5 py-1 text-xs font-bold gap-1.5",
  lg: "min-h-8 px-3 py-1.5 text-sm font-bold gap-2",
};

const dotStyles = {
  default: "bg-[var(--kyu-border-strong)]",
  brand: "bg-[var(--kyu-purple)]",
  success: "bg-[var(--kyu-success)]",
  error: "bg-[var(--kyu-error)]",
  warning: "bg-[var(--kyu-warning)]",
  info: "bg-[var(--kyu-blue)]",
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
  const safeVariant = variantStyles[variant] ? variant : "default";
  const safeSize = sizeStyles[size] ? size : "md";
  const styles = variantStyles[safeVariant][style] ?? variantStyles.default.subtle;
  const iconSize = safeSize === "sm" ? "h-3 w-3" : safeSize === "lg" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <span
      className={cn(
        "inline-flex max-w-full min-w-0 items-center rounded-full leading-none whitespace-nowrap",
        "transition-colors duration-150 motion-reduce:transition-none",
        styles,
        sizeStyles[safeSize],
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn(
            "shrink-0 rounded-full",
            safeSize === "sm" ? "h-1.5 w-1.5" : safeSize === "lg" ? "h-2.5 w-2.5" : "h-2 w-2",
            dotStyles[safeVariant],
            pulse && "motion-safe:animate-pulse"
          )}
        />
      )}

      {icon && !dot && (
        <span aria-hidden="true" className={cn("shrink-0", iconSize)}>
          {icon}
        </span>
      )}

      {children != null && children !== false && (
        <span className="min-w-0 truncate">{children}</span>
      )}

      {removable && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onRemove?.();
          }}
          aria-label={`Remove ${typeof children === "string" ? children : "item"}`}
          className={cn(
            "-mr-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
            "transition-colors hover:bg-current/10 active:scale-95",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-1",
            "motion-reduce:transition-none"
          )}
        >
          <KyuIcon name="close" className={safeSize === "sm" ? "h-2.5 w-2.5" : safeSize === "lg" ? "h-3.5 w-3.5" : "h-3 w-3"} />
        </button>
      )}
    </span>
  );
};

export default Badge;
