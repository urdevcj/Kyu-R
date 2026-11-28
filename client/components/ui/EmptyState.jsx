import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: {
    wrapper:     "py-8 px-4 gap-2",
    icon:        "h-8 w-8 text-neutral-300 dark:text-neutral-600",
    title:       "text-sm font-semibold text-neutral-700 dark:text-neutral-300",
    description: "text-xs text-neutral-400 dark:text-neutral-500 max-w-[240px]",
    action:      "mt-1",
  },
  md: {
    wrapper:     "py-12 px-6 gap-3",
    icon:        "h-10 w-10 text-neutral-300 dark:text-neutral-600",
    title:       "text-base font-semibold text-neutral-700 dark:text-neutral-300",
    description: "text-sm text-neutral-400 dark:text-neutral-500 max-w-[320px]",
    action:      "mt-2",
  },
  lg: {
    wrapper:     "py-20 px-8 gap-4",
    icon:        "h-14 w-14 text-neutral-300 dark:text-neutral-600",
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
            "flex items-center justify-center",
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

export { EmptyState };

export default EmptyState;