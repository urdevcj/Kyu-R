import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: {
    wrapper: "gap-3 rounded-xl px-4 py-6 sm:px-5 sm:py-7",
    iconShell: "h-11 w-11 rounded-xl",
    icon: "h-5 w-5",
    title: "text-sm",
    description: "max-w-[24rem] text-xs",
    action: "mt-1",
  },
  md: {
    wrapper: "gap-4 rounded-2xl px-5 py-9 sm:px-8 sm:py-11",
    iconShell: "h-14 w-14 rounded-2xl",
    icon: "h-6 w-6",
    title: "text-lg sm:text-xl",
    description: "max-w-[30rem] text-sm",
    action: "mt-1.5",
  },
  lg: {
    wrapper: "min-h-[16rem] gap-5 rounded-3xl px-6 py-12 sm:px-12 sm:py-16",
    iconShell: "h-16 w-16 rounded-2xl",
    icon: "h-8 w-8",
    title: "text-xl sm:text-2xl",
    description: "max-w-[34rem] text-sm sm:text-base",
    action: "mt-2",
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
  const styles = sizeStyles[size] ?? sizeStyles.md;

  return (
    <div
      data-empty-state
      data-size={sizeStyles[size] ? size : "md"}
      className={cn(
        "kyu-empty-state flex w-full min-w-0 flex-col items-center justify-center text-center",
        "border border-[var(--kyu-border)] bg-[color-mix(in_srgb,var(--kyu-purple)_3%,var(--kyu-card))]",
        "shadow-[0_2px_0_color-mix(in_srgb,var(--kyu-ink)_4%,transparent)]",
        styles.wrapper,
        className
      )}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "kyu-empty-state-icon flex shrink-0 items-center justify-center",
            "border border-[color-mix(in_srgb,var(--kyu-purple)_12%,var(--kyu-border))]",
            "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]",
            "shadow-[0_3px_0_color-mix(in_srgb,var(--kyu-purple)_10%,transparent)]",
            styles.iconShell
          )}
        >
          <span className={cn("flex items-center justify-center", styles.icon)}>
            {icon}
          </span>
        </span>
      )}

      <div className="kyu-empty-state-copy flex w-full min-w-0 flex-col items-center gap-1.5">
        {title && (
          <p className={cn(
            "max-w-full break-words font-extrabold leading-snug tracking-[-0.025em] text-[var(--kyu-ink)]",
            styles.title
          )}>
            {title}
          </p>
        )}
        {description && (
          <p className={cn(
            "max-w-full break-words leading-relaxed text-[var(--kyu-muted)]",
            styles.description
          )}>
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className={cn("kyu-empty-state-action max-w-full", styles.action)}>
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
