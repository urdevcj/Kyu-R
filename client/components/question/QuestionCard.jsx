import { cn } from "@/utils/cn";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import Badge from "@/components/ui/Badge";

const CORRECT_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 shrink-0"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5z"
      clipRule="evenodd"
    />
  </svg>
);

const WRONG_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 shrink-0"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22z"
      clipRule="evenodd"
    />
  </svg>
);

const VARIANT_CONFIG = {
  default: {
    container: "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900",
    index: "text-neutral-400 dark:text-neutral-500",
  },
  correct: {
    container: "border-correct/30 bg-correct/5 dark:border-correct/20 dark:bg-correct/10",
    index: "text-correct dark:text-correct",
  },
  incorrect: {
    container: "border-error/30 bg-error/5 dark:border-error/20 dark:bg-error/10",
    index: "text-error dark:text-error",
  },
  active: {
    container: "border-brand/40 bg-brand/5 dark:border-brand/30 dark:bg-brand/10",
    index: "text-brand dark:text-brand",
  },
};

export default function QuestionCard({
  question,
  index,
  variant = "default",
  onClick,
  selected = false,
  actions,
  className,
}) {
  const {
    text = "",
    difficulty,
    answerChoices = [],
    explanation,
  } = question ?? {};

  const config = VARIANT_CONFIG[variant] ?? VARIANT_CONFIG.default;
  const isInteractive = typeof onClick === "function";
  const correctCount = answerChoices?.filter((c) => c.isCorrect).length ?? 0;

  const Wrapper = "div";

  return (
    <Wrapper
      role={isInteractive ? "button" : undefined}
      aria-pressed={isInteractive ? Boolean(selected) : undefined}
      aria-label={isInteractive && index !== undefined ? `Select question ${index + 1}${text ? `: ${text}` : ""}` : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      onClick={isInteractive ? onClick : undefined}
      onKeyDown={isInteractive ? (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onClick();
        }
      } : undefined}
      className={cn(
        "w-full rounded-xl border p-4 text-left transition-colors",
        config.container,
        isInteractive && "cursor-pointer hover:border-brand/40 hover:bg-brand/5 dark:hover:border-brand/30 dark:hover:bg-brand/10",
        isInteractive && "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
        className
      )}
    >
      <div className="flex items-start gap-3">
        {/* Question number */}
        {index !== undefined && (
          <span
            className={cn(
              "mt-0.5 shrink-0 text-xs font-semibold tabular-nums",
              config.index
            )}
          >
            {index + 1}
          </span>
        )}

        <div className="flex flex-1 flex-col gap-3 min-w-0">
          {/* Question text and result icon */}
          <div className="flex min-w-0 items-start justify-between gap-2">
            <p className="min-w-0 break-words text-sm font-medium leading-snug text-neutral-900 dark:text-neutral-50">
              {text}
            </p>

            <div className="shrink-0">
              {variant === "correct" && (
                <span className="text-correct">{CORRECT_ICON}</span>
              )}
              {variant === "incorrect" && (
                <span className="text-error">{WRONG_ICON}</span>
              )}
            </div>
          </div>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2">
            <DifficultyBadge difficulty={difficulty} size="sm" />

            {answerChoices !== undefined && (
              <Badge variant="default" style="subtle" size="sm">
                {answerChoices.length} {answerChoices.length === 1 ? "choice" : "choices"}
              </Badge>
            )}

            {explanation && (
              <Badge variant="success" style="subtle" size="sm">
                Has explanation
              </Badge>
            )}
          </div>

          {/* Inline actions — editor reorder handle, delete button, etc. */}
          {actions && (
            <div className="flex items-center gap-2">
              {actions}
            </div>
          )}
        </div>
      </div>
    </Wrapper>
  );
}