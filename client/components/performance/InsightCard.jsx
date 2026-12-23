import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const INSIGHT_CONFIG = {
  strength: {
    label: "Strength",
    icon: <KyuIcon name="trend" className="h-5 w-5" />,
    iconBg: "bg-correct/10 dark:bg-correct/15",
    iconColor: "text-correct",
    marker: "bg-correct",
  },
  weakness: {
    label: "Needs practice",
    icon: <KyuIcon name="warning" className="h-5 w-5" />,
    iconBg: "bg-warning/10 dark:bg-warning/15",
    iconColor: "text-warning",
    marker: "bg-warning",
  },
  improvement: {
    label: "Improvement",
    icon: <KyuIcon name="trend" className="h-5 w-5" />,
    iconBg: "bg-correct/10 dark:bg-correct/15",
    iconColor: "text-correct",
    marker: "bg-correct",
  },
  warning: {
    label: "Needs attention",
    icon: <KyuIcon name="warning" className="h-5 w-5" />,
    iconBg: "bg-warning/10 dark:bg-warning/15",
    iconColor: "text-warning",
    marker: "bg-warning",
  },
  info: {
    label: "Insight",
    icon: <KyuIcon name="info" className="h-5 w-5" />,
    iconBg: "bg-[var(--md-sys-color-primary)]/10",
    iconColor: "text-[var(--md-sys-color-primary)]",
    marker: "bg-brand",
  },
  streak: {
    label: "Consistency",
    icon: <KyuIcon name="flame" className="h-5 w-5" />,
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
