import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";

const CORRECT_ICON = (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25z"
      clipRule="evenodd"
    />
  </svg>
);

const INCORRECT_ICON = (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72z"
      clipRule="evenodd"
    />
  </svg>
);

const TIMEOUT_ICON = (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-10 w-10" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6z"
      clipRule="evenodd"
    />
  </svg>
);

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