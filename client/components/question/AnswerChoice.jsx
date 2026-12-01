import { cn } from "@/utils/cn";

const ANSWER_COLORS = {
  A: {
    default:
      "border-answer-a/40 bg-answer-a/10 text-answer-a hover:border-answer-a hover:bg-answer-a/20 dark:border-answer-a/30 dark:bg-answer-a/10 dark:hover:border-answer-a/60",
    selected:
      "border-answer-a bg-answer-a/20 text-answer-a dark:border-answer-a/70 dark:bg-answer-a/20",
    correct:
      "border-correct/40 bg-correct/10 text-correct dark:border-correct/40 dark:bg-correct/10",
    incorrect:
      "border-error/40 bg-error/10 text-error dark:border-error/40 dark:bg-error/10",
    correctReveal:
      "border-correct bg-correct/15 text-correct dark:border-correct/70 dark:bg-correct/15",
  },
  B: {
    default:
      "border-answer-b/40 bg-answer-b/10 text-answer-b hover:border-answer-b hover:bg-answer-b/20 dark:border-answer-b/30 dark:bg-answer-b/10 dark:hover:border-answer-b/60",
    selected:
      "border-answer-b bg-answer-b/20 text-answer-b dark:border-answer-b/70 dark:bg-answer-b/20",
    correct:
      "border-correct/40 bg-correct/10 text-correct dark:border-correct/40 dark:bg-correct/10",
    incorrect:
      "border-error/40 bg-error/10 text-error dark:border-error/40 dark:bg-error/10",
    correctReveal:
      "border-correct bg-correct/15 text-correct dark:border-correct/70 dark:bg-correct/15",
  },
  C: {
    default:
      "border-answer-c/40 bg-answer-c/10 text-answer-c hover:border-answer-c hover:bg-answer-c/20 dark:border-answer-c/30 dark:bg-answer-c/10 dark:hover:border-answer-c/60",
    selected:
      "border-answer-c bg-answer-c/20 text-answer-c dark:border-answer-c/70 dark:bg-answer-c/20",
    correct:
      "border-correct/40 bg-correct/10 text-correct dark:border-correct/40 dark:bg-correct/10",
    incorrect:
      "border-error/40 bg-error/10 text-error dark:border-error/40 dark:bg-error/10",
    correctReveal:
      "border-correct bg-correct/15 text-correct dark:border-correct/70 dark:bg-correct/15",
  },
  D: {
    default:
      "border-answer-d/40 bg-answer-d/10 text-answer-d hover:border-answer-d hover:bg-answer-d/20 dark:border-answer-d/30 dark:bg-answer-d/10 dark:hover:border-answer-d/60",
    selected:
      "border-answer-d bg-answer-d/20 text-answer-d dark:border-answer-d/70 dark:bg-answer-d/20",
    correct:
      "border-correct/40 bg-correct/10 text-correct dark:border-correct/40 dark:bg-correct/10",
    incorrect:
      "border-error/40 bg-error/10 text-error dark:border-error/40 dark:bg-error/10",
    correctReveal:
      "border-correct bg-correct/15 text-correct dark:border-correct/70 dark:bg-correct/15",
  },
};

const LABELS = ["A", "B", "C", "D"];

const CORRECT_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5z"
      clipRule="evenodd"
    />
  </svg>
);

const WRONG_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22z"
      clipRule="evenodd"
    />
  </svg>
);

function resolveColorState({ colorKey, isSelected, isCorrect, isIncorrect, isCorrectReveal }) {
  const colors = ANSWER_COLORS[colorKey] ?? ANSWER_COLORS.A;
  if (isCorrectReveal) return colors.correctReveal;
  if (isCorrect) return colors.correct;
  if (isIncorrect) return colors.incorrect;
  if (isSelected) return colors.selected;
  return colors.default;
}

export default function AnswerChoice({
  choice,
  index,
  isSelected = false,
  isCorrect = false,
  isIncorrect = false,
  isCorrectReveal = false,
  isDisabled = false,
  onClick,
  className,
}) {
  const label = LABELS[index] ?? String(index + 1);
  const colorKey = LABELS[index] ?? "A";

  const colorClasses = resolveColorState({
    colorKey,
    isSelected,
    isCorrect,
    isIncorrect,
    isCorrectReveal,
  });

  const isInteractive = typeof onClick === "function" && !isDisabled;
  const showCorrectIcon = isCorrect || isCorrectReveal;
  const showWrongIcon = isIncorrect;

  return (
    <button
      type="button"
      onClick={isInteractive ? onClick : undefined}
      disabled={isDisabled}
      aria-pressed={isSelected}
      aria-label={`Choice ${label}: ${choice.text}`}
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl border px-4 py-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-200",
        "min-h-[4rem] shadow-sm sm:px-5 sm:py-[1.125rem]",
        colorClasses,
        isInteractive
          ? "cursor-pointer hover:-translate-y-[0.0625rem] hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]"
          : "cursor-default",
        isDisabled && "opacity-60 cursor-not-allowed",
        className
      )}
    >
      {/* Choice label badge */}
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
          "bg-current/10 ring-1 ring-current/10"
        )}
        aria-hidden="true"
      >
        {label}
      </span>

      {/* Choice text */}
      <span className="min-w-0 flex-1 text-sm font-medium leading-relaxed sm:text-base">
        {choice.text}
      </span>

      {/* Result icon */}
      {showCorrectIcon && (
        <span className="text-correct">{CORRECT_ICON}</span>
      )}
      {showWrongIcon && (
        <span className="text-error">{WRONG_ICON}</span>
      )}
    </button>
  );
}