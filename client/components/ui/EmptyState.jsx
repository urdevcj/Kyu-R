import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: {
    wrapper: "gap-2 px-4 py-8",
    icon: "h-5 w-5",
    title: "text-sm",
    description: "max-w-[15rem] text-xs",
    action: "mt-1",
  },
  md: {
    wrapper: "gap-3 px-6 py-12",
    icon: "h-6 w-6",
    title: "text-base",
    description: "max-w-[20rem] text-sm",
    action: "mt-2",
  },
  lg: {
    wrapper: "gap-4 px-8 py-20",
    icon: "h-8 w-8",
    title: "text-lg",
    description: "max-w-[25rem] text-sm",
    action: "mt-3",
  },
};

const EmptyState = ({ icon, title, description, action, size = "md", className }) => {
  const styles = sizeStyles[size] ?? sizeStyles.md;

  return (
    <div className={cn(
      "flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--kyu-border-strong)] bg-[var(--color-bg-muted)]/45 text-center",
      styles.wrapper,
      className
    )}>
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)] shadow-[0_3px_0_color-mix(in_srgb,var(--kyu-purple)_12%,transparent)]",
            styles.icon
          )}
        >
          {icon}
        </span>
      )}
      <div className="flex flex-col items-center gap-1">
        {title && <p className={cn("font-extrabold leading-snug tracking-tight text-[var(--kyu-ink)]", styles.title)}>{title}</p>}
        {description && <p className={cn("leading-relaxed text-[var(--kyu-muted)]", styles.description)}>{description}</p>}
      </div>
      {action && <div className={cn(styles.action)}>{action}</div>}
    </div>
  );
};

export default EmptyState;
