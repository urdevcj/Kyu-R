import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";

const RESULT_CONFIG = {
  correct: {
    label: "Correct!",
    bg: "bg-correct dark:bg-correct/90",
    text: "text-white",
    subtext: "text-white/80",
  },
  incorrect: {
    label: "Incorrect",
    bg: "bg-error dark:bg-error/90",
    text: "text-white",
    subtext: "text-white/80",
  },
  timeout: {
    label: "Time's up",
    bg: "bg-neutral-700 dark:bg-neutral-800",
    text: "text-white",
    subtext: "text-white/70",
  },
};

export default function QuestionResultBanner({
  result,
  pointsEarned,
  rank,
  totalPlayers,
  visible,
  className,
}) {
  if (!visible) return null;

  const config = RESULT_CONFIG[result] ?? RESULT_CONFIG.incorrect;
  const showPoints = result === "correct" && pointsEarned != null;
  const showRank = rank != null && totalPlayers != null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-between gap-4 px-4 py-3",
        "animate-slide-down",
        config.bg,
        className
      )}
    >
      {/* Result label */}
      <span className={cn("text-sm font-bold", config.text)}>
        {config.label}
      </span>

      {/* Points and rank */}
      <div className="flex items-center gap-4">
        {showPoints && (
          <span className={cn("text-sm font-semibold tabular-nums", config.text)}>
            +{formatScore(pointsEarned)} pts
          </span>
        )}

        {showRank && (
          <span className={cn("text-sm tabular-nums", config.subtext)}>
            #{rank} of {totalPlayers}
          </span>
        )}
      </div>
    </div>
  );
}