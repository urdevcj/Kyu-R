import { cn } from "@/utils/cn";

const TEAM_CONFIG = {
  red: {
    label: "Red Team",
    dot: "bg-answer-a",
    text: "text-answer-a",
    container: "border-answer-a/30 bg-answer-a/10 dark:border-answer-a/20 dark:bg-answer-a/10",
  },
  blue: {
    label: "Blue Team",
    dot: "bg-answer-b",
    text: "text-answer-b",
    container: "border-answer-b/30 bg-answer-b/10 dark:border-answer-b/20 dark:bg-answer-b/10",
  },
  green: {
    label: "Green Team",
    dot: "bg-answer-c",
    text: "text-answer-c",
    container: "border-answer-c/30 bg-answer-c/10 dark:border-answer-c/20 dark:bg-answer-c/10",
  },
  orange: {
    label: "Orange Team",
    dot: "bg-answer-d",
    text: "text-answer-d",
    container: "border-answer-d/30 bg-answer-d/10 dark:border-answer-d/20 dark:bg-answer-d/10",
  },
};

export default function TeamLabel({
  color,
  name,
  size = "md",
  className,
}) {
  const config = TEAM_CONFIG[color] ?? TEAM_CONFIG.red;
  const displayName = name ?? config.label;

  return (
    <span
      aria-label={`Team: ${displayName}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium",
        size === "sm" && "px-2 py-0.5 text-xs",
        size === "md" && "px-2.5 py-1 text-xs",
        size === "lg" && "px-3 py-1.5 text-sm",
        config.container,
        className
      )}
    >
      <span
        className={cn("shrink-0 rounded-full", config.dot,
          size === "sm" && "h-1.5 w-1.5",
          size === "md" && "h-2 w-2",
          size === "lg" && "h-2.5 w-2.5",
        )}
        aria-hidden="true"
      />
      <span className={config.text}>{displayName}</span>
    </span>
  );
}