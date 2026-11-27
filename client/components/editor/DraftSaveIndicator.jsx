import { cn } from "@/utils/cn";

const SAVE_STATES = {
  idle: null,
  saving: {
    label: "Saving...",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="h-3.5 w-3.5 animate-spin"
        aria-hidden="true"
      >
        <circle
          cx="10"
          cy="10"
          r="7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="10 34"
        />
      </svg>
    ),
    className: "text-neutral-400 dark:text-neutral-500",
  },
  saved: {
    label: "Saved",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z"
          clipRule="evenodd"
        />
      </svg>
    ),
    className: "text-correct dark:text-correct/80",
  },
  error: {
    label: "Save failed",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-1-9a.75.75 0 0 1 .75.75v4a.75.75 0 0 1-1.5 0v-4A.75.75 0 0 1 10 5z"
          clipRule="evenodd"
        />
      </svg>
    ),
    className: "text-error dark:text-error/80",
  },
};

export default function DraftSaveIndicator({ state = "idle", className }) {
  const config = SAVE_STATES[state];

  // Idle state renders nothing — no need to show "Nothing to save yet".
  if (!config) return null;

  return (
    <span
      aria-live="polite"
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