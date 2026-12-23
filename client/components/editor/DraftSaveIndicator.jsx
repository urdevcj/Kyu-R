import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const SAVE_STATES = {
  idle: null,
  saving: {
    label: "Saving...",
    icon: <KyuIcon name="refresh" className="h-3.5 w-3.5 animate-spin" />,
    className: "text-neutral-400 dark:text-neutral-500",
  },
  saved: {
    label: "Saved",
    icon: <KyuIcon name="check" className="h-3.5 w-3.5" />,
    className: "text-correct dark:text-correct/80",
  },
  error: {
    label: "Save failed",
    icon: <KyuIcon name="warning" className="h-3.5 w-3.5" />,
    className: "text-error dark:text-error/80",
  },
};

export default function DraftSaveIndicator({ state = "idle", className }) {
  const config = SAVE_STATES[state];

  // Idle state renders nothing — no need to show "Nothing to save yet".
  if (!config) return null;

  return (
    <span
      role="status"
      aria-label={config.label}
      className={cn(
        "flex items-center gap-1.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.icon}
      {config.label}
    </span>
  );
}