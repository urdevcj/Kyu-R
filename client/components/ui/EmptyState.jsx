import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: {
    wrapper:     "py-8 px-4 gap-2",
    icon:        "h-5 w-5 text-[var(--md-sys-color-primary)]",
    title:       "text-sm font-semibold text-[var(--md-sys-color-on-surface)]",
    description: "text-xs text-[var(--md-sys-color-on-surface-variant)] max-w-[15rem]",
    action:      "mt-1",
  },
  md: {
    wrapper:     "py-12 px-6 gap-3",
    icon:        "h-6 w-6 text-[var(--md-sys-color-primary)]",
    title:       "text-base font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]",
    description: "max-w-[20rem] text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]",
    action:      "mt-2",
  },
  lg: {
    wrapper:     "py-20 px-8 gap-4",
    icon:        "h-8 w-8 text-[var(--md-sys-color-primary)]",
    title:       "text-lg font-semibold text-[var(--md-sys-color-on-surface)]",
    description: "text-sm text-[var(--md-sys-color-on-surface-variant)] max-w-[25rem]",
    action:      "mt-3",
  },
};

const EmptyState = ({
  icon,
  title,
  description,
  action,
  size = "md",
  className,
}) => {
  const styles = sizeStyles[size];

  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center text-center",
        styles.wrapper,
        className
      )}
    >
      {/* Icon */}
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-primary-container)]",
            styles.icon
          )}
        >
          {icon}
        </span>
      )}

      {/* Text block */}
      <div className="flex flex-col items-center gap-1">
        {title && (
          <p className={cn("leading-snug", styles.title)}>{title}</p>
        )}
        {description && (
          <p className={cn("leading-relaxed", styles.description)}>
            {description}
          </p>
        )}
      </div>

      {/* CTA */}
      {action && (
        <div className={cn(styles.action)}>
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;