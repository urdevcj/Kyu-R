import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { formatScore } from "@/utils/formatters";

const CORRECT_ICON = <KyuIcon name="checkCircle" className="h-10 w-10" />;

const INCORRECT_ICON = <KyuIcon name="error" className="h-10 w-10" />;

const TIMEOUT_ICON = <KyuIcon name="clock" className="h-10 w-10" />;

const RESULT_CONFIG = {
  correct: {
    icon: CORRECT_ICON,
    label: "Correct!",
    iconColor: "text-correct",
    labelColor: "text-correct dark:text-correct/90",
    bg: "bg-correct/5 dark:bg-correct/10",
    border: "border-correct/20 dark:border-correct/15",
  },
  incorrect: {
    icon: INCORRECT_ICON,
    label: "Incorrect",
    iconColor: "text-error",
    labelColor: "text-error dark:text-error/90",
    bg: "bg-error/5 dark:bg-error/10",
    border: "border-error/20 dark:border-error/15",
  },
  timeout: {
    icon: TIMEOUT_ICON,
    label: "Time's up!",
    iconColor: "text-neutral-400 dark:text-neutral-500",
    labelColor: "text-neutral-600 dark:text-neutral-400",
    bg: "bg-neutral-50 dark:bg-neutral-800/50",
    border: "border-neutral-200 dark:border-neutral-700",
  },
};

export default function AnswerResultOverlay({
  result,
  pointsEarned,
  correctAnswerText,
  visible,
  className,
}) {
  if (!visible) return null;

  const config = RESULT_CONFIG[result] ?? RESULT_CONFIG.incorrect;
  const showPoints = pointsEarned != null && pointsEarned > 0;
  const showCorrectAnswer = result !== "correct" && correctAnswerText;

  return (
    <div
      role="status"
      aria-live="assertive"
      aria-label={`${config.label}${showPoints ? `. You earned ${pointsEarned} points.` : ""}`}
      className={cn(
        "flex flex-col items-center gap-3 rounded-xl border p-5 text-center",
        "animate-fade-in",
        config.bg,
        config.border,
        className
      )}
    >
      <span className={config.iconColor}>{config.icon}</span>

      <div className="flex flex-col gap-1">
        <span className={cn("text-xl font-bold", config.labelColor)}>
          {config.label}
        </span>

        {showPoints && (
          <span className="text-sm font-semibold text-correct">
            +{formatScore(pointsEarned)} pts
          </span>
        )}
      </div>

      {showCorrectAnswer && (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
            Correct answer
          </span>
          <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            {correctAnswerText}
          </span>
        </div>
      )}
    </div>
  );
}