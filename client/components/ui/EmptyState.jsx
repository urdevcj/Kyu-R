import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: {
    wrapper:     "py-8 px-4 gap-2",
    icon:        "h-5 w-5 text-fuchsia-600 dark:text-fuchsia-300",
    title:       "text-sm font-semibold text-neutral-700 dark:text-neutral-300",
    description: "text-xs text-neutral-400 dark:text-neutral-500 max-w-[240px]",
    action:      "mt-1",
  },
  md: {
    wrapper:     "py-12 px-6 gap-3",
    icon:        "h-6 w-6 text-fuchsia-600 dark:text-fuchsia-300",
    title:       "text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-100",
    description: "max-w-[320px] text-sm leading-relaxed text-neutral-500 dark:text-neutral-400",
    action:      "mt-2",
  },
  lg: {
    wrapper:     "py-20 px-8 gap-4",
    icon:        "h-8 w-8 text-fuchsia-600 dark:text-fuchsia-300",
    title:       "text-lg font-semibold text-neutral-700 dark:text-neutral-300",
    description: "text-sm text-neutral-500 dark:text-neutral-400 max-w-[400px]",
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
            "flex h-12 w-12 items-center justify-center rounded-2xl border border-pink-100 bg-gradient-to-br from-pink-50 via-fuchsia-50 to-violet-50 shadow-sm dark:border-fuchsia-400/15 dark:from-pink-500/10 dark:via-fuchsia-500/10 dark:to-violet-500/10",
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