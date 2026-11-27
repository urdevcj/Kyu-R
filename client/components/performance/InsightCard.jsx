import { cn } from "@/utils/cn";

const INSIGHT_CONFIG = {
  improvement: {
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M12.577 4.878a.75.75 0 0 1 .919-.53l4.78 1.281a.75.75 0 0 1 .531.919l-1.281 4.78a.75.75 0 0 1-1.449-.387l.81-3.022a19.407 19.407 0 0 0-5.594 5.203.75.75 0 0 1-1.139.093L7 10.06l-4.72 4.72a.75.75 0 0 1-1.06-1.061l5.25-5.25a.75.75 0 0 1 1.06 0l3.074 3.073a20.923 20.923 0 0 1 5.545-5.165l-3.037-.815a.75.75 0 0 1-.53-.919z"
          clipRule="evenodd"
        />
      </svg>
    ),
    iconBg: "bg-correct/10 dark:bg-correct/15",
    iconColor: "text-correct",
    borderColor: "border-correct/20 dark:border-correct/15",
  },
  warning: {
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
          clipRule="evenodd"
        />
      </svg>
    ),
    iconBg: "bg-warning/10 dark:bg-warning/15",
    iconColor: "text-warning",
    borderColor: "border-warning/20 dark:border-warning/15",
  },
  info: {
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9z"
          clipRule="evenodd"
        />
      </svg>
    ),
    iconBg: "bg-brand/10 dark:bg-brand/15",
    iconColor: "text-brand",
    borderColor: "border-brand/20 dark:border-brand/15",
  },
  streak: {
    icon: (
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
        <path d="M15.98 1.804a1 1 0 0 0-1.96 0l-.24 1.192a1 1 0 0 1-.784.785l-1.192.238a1 1 0 0 0 0 1.962l1.192.238a1 1 0 0 1 .785.785l.238 1.192a1 1 0 0 0 1.962 0l.238-1.192a1 1 0 0 1 .785-.785l1.192-.238a1 1 0 0 0 0-1.962l-1.192-.238a1 1 0 0 1-.785-.785l-.238-1.192zM6.949 5.684a1 1 0 0 0-1.898 0l-.683 2.051a1 1 0 0 1-.633.633l-2.051.683a1 1 0 0 0 0 1.898l2.051.684a1 1 0 0 1 .633.632l.683 2.051a1 1 0 0 0 1.898 0l.683-2.051a1 1 0 0 1 .633-.633l2.051-.683a1 1 0 0 0 0-1.898l-2.051-.683a1 1 0 0 1-.633-.633L6.95 5.684zM13.949 13.684a1 1 0 0 0-1.898 0l-.184.551a1 1 0 0 1-.632.633l-.551.183a1 1 0 0 0 0 1.898l.551.184a1 1 0 0 1 .633.632l.183.551a1 1 0 0 0 1.898 0l.184-.551a1 1 0 0 1 .632-.632l.551-.184a1 1 0 0 0 0-1.898l-.551-.183a1 1 0 0 1-.633-.633l-.183-.551z" />
      </svg>
    ),
    iconBg: "bg-warning/10 dark:bg-warning/15",
    iconColor: "text-warning",
    borderColor: "border-warning/20 dark:border-warning/15",
  },
};

export default function InsightCard({ insight, className }) {
  const { type, title, body } = insight;
  const config = INSIGHT_CONFIG[type] ?? INSIGHT_CONFIG.info;

  return (
    <div
      className={cn(
        "flex gap-3 rounded-xl border bg-white p-4",
        "dark:bg-neutral-900",
        config.borderColor,
        className
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          config.iconBg,
          config.iconColor
        )}
      >
        {config.icon}
      </span>

      <div className="flex flex-col gap-1 min-w-0">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          {title}
        </span>
        <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
          {body}
        </p>
      </div>
    </div>
  );
}