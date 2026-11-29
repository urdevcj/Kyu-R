import { cn } from "@/utils/cn";

const READY_CONFIGS = {
  waiting: {
    label: "Waiting for players",
    dot: "bg-neutral-300 dark:bg-neutral-600",
    text: "text-neutral-500 dark:text-neutral-400",
    container:
      "border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800/50",
  },
  ready: {
    label: "Ready to start",
    dot: "bg-correct animate-pulse",
    text: "text-correct dark:text-correct/90",
    container:
      "border-correct/30 bg-correct/5 dark:border-correct/20 dark:bg-correct/10",
  },
  full: {
    label: "Room is full",
    dot: "bg-warning",
    text: "text-warning-dark dark:text-warning",
    container:
      "border-warning/30 bg-warning/5 dark:border-warning/20 dark:bg-warning/10",
  },
};

export default function LobbyReadyBadge({ playerCount, playerLimit, minPlayers = 2, className }) {
  const isFull = playerLimit != null && playerCount >= playerLimit;
  const isReady = playerCount >= minPlayers;

  const variant = isFull ? "full" : isReady ? "ready" : "waiting";
  const config = READY_CONFIGS[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={config.label}
      className={cn(
        "flex items-center gap-2 rounded-full border px-3.5 py-2 shadow-[0_0.0625rem_0.125rem_rgb(20_20_40/0.03)]",
        config.container,
        className
      )}
    >
      <span
        className={cn("h-2 w-2 shrink-0 rounded-full", config.dot)}
        aria-hidden="true"
      />
      <span className={cn("text-xs font-medium", config.text)}>
        {config.label}
      </span>
    </div>
  );
}