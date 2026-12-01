import { cn } from "@/utils/cn";

const INSIGHT_CONFIG = {
  strength: {
    label: "Strength",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 14.5 7.2 10l3 2.7L17 5.5M12.5 5.5H17v4.5" />
      </svg>
    ),
    iconBg: "bg-correct/10 dark:bg-correct/15",
    iconColor: "text-correct",
    marker: "bg-correct",
  },
  weakness: {
    label: "Needs practice",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6.5v4m0 3h.01M8.3 3.4 2.7 13a2 2 0 0 0 1.7 3h11.2a2 2 0 0 0 1.7-3L11.7 3.4a2 2 0 0 0-3.4 0Z" />
      </svg>
    ),
    iconBg: "bg-warning/10 dark:bg-warning/15",
    iconColor: "text-warning",
    marker: "bg-warning",
  },
  improvement: {
    label: "Improvement",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 14.5 7.2 10l3 2.7L17 5.5M12.5 5.5H17v4.5" />
      </svg>
    ),
    iconBg: "bg-correct/10 dark:bg-correct/15",
    iconColor: "text-correct",
    marker: "bg-correct",
  },
  warning: {
    label: "Needs attention",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6.5v4m0 3h.01M8.3 3.4 2.7 13a2 2 0 0 0 1.7 3h11.2a2 2 0 0 0 1.7-3L11.7 3.4a2 2 0 0 0-3.4 0Z" />
      </svg>
    ),
    iconBg: "bg-warning/10 dark:bg-warning/15",
    iconColor: "text-warning",
    marker: "bg-warning",
  },
  info: {
    label: "Insight",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden="true">
        <circle cx="10" cy="10" r="7.25" />
        <path strokeLinecap="round" d="M10 9v4m0-6h.01" />
      </svg>
    ),
    iconBg: "bg-[var(--md-sys-color-primary)]/10",
    iconColor: "text-[var(--md-sys-color-primary)]",
    marker: "bg-brand",
  },
  streak: {
    label: "Consistency",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.2 2.5c.5 2.3-1.8 3.2-1.1 5.1.4 1.1 1.5 1.2 2.1.3.5-.7.5-1.5.4-2.1 2.2 1.5 3.7 3.6 3.7 6a5.3 5.3 0 0 1-10.6 0c0-2.1 1.1-4.1 3.1-5.7-.1 2 0 2.8.7 3.2.7-2.4 2.3-3.6 1.7-6.8Z" />
      </svg>
    ),
    iconBg: "bg-warning/10 dark:bg-warning/15",
    iconColor: "text-warning",
    marker: "bg-warning",
  },
};

export default function InsightCard({ insight, className }) {
  const type = insight?.type;
  const config = INSIGHT_CONFIG[type] ?? INSIGHT_CONFIG.info;
  const title = insight?.title || (type === "strength" ? "Your strongest subject" : type === "weakness" ? "An area to practice" : "Learning insight");
  const body = insight?.body || insight?.message || "Keep practicing to build a clearer picture of your progress.";

  return (
    <article
      className={cn(
        "kyu-performance-insight-card group relative flex min-w-0 flex-col overflow-hidden rounded-2xl",
        "border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5", 
        "transition-[border-color,background-color,transform] duration-200 hover:border-[var(--md-sys-color-primary)]/40", 
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            config.iconBg,
            config.iconColor
          )}
        >
          {config.icon}
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[0.625rem] font-bold uppercase tracking-[0.13em] text-[var(--md-sys-color-on-surface-variant)]">
              {config.label}
            </span>
            <span className={cn("h-1 w-1 rounded-full", config.marker)} aria-hidden="true" />
          </div>
          <h3 className="mt-1 break-words text-sm font-bold leading-snug text-[var(--md-sys-color-on-surface)] sm:text-[0.9375rem]">
            {title}
          </h3>
        </div>
      </div>

      <p className="mt-3 text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
        {body}
      </p>
    </article>
  );
}
