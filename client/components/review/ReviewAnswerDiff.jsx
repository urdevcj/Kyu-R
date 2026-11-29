import { cn } from "@/utils/cn";

const WRONG_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22z"
      clipRule="evenodd"
    />
  </svg>
);

const CORRECT_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5z"
      clipRule="evenodd"
    />
  </svg>
);

const TIMEOUT_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5z"
      clipRule="evenodd"
    />
  </svg>
);

export default function ReviewAnswerDiff({
  submittedChoice,
  correctChoice,
  didTimeout = false,
  className,
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Submitted answer */}
      <div
        className={cn(
          "flex items-start gap-3 rounded-lg border px-3 py-2.5",
          didTimeout
            ? "border-neutral-200 bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800/50"
            : "border-error/30 bg-error/5 dark:border-error/20 dark:bg-error/10"
        )}
      >
        <span
          className={cn(
            "mt-0.5",
            didTimeout
              ? "text-neutral-400 dark:text-neutral-500"
              : "text-error"
          )}
        >
          {didTimeout ? TIMEOUT_ICON : WRONG_ICON}
        </span>

        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
            {didTimeout ? "No answer" : "Your answer"}
          </span>
          <span
            className={cn(
              "text-sm leading-snug",
              didTimeout
                ? "italic text-neutral-400 dark:text-neutral-500"
                : "text-error dark:text-error/90"
            )}
          >
            {didTimeout
              ? "No answer was recorded for this question."
              : (submittedChoice?.text ?? "Unknown answer")}
          </span>
        </div>
      </div>

      {/* Correct answer */}
      {correctChoice && (
        <div className="flex items-start gap-3 rounded-lg border border-correct/30 bg-correct/5 px-3 py-2.5 dark:border-correct/20 dark:bg-correct/10">
          <span className="mt-0.5 text-correct">{CORRECT_ICON}</span>

          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
              Correct answer
            </span>
            <span className="text-sm leading-snug text-correct dark:text-correct/90">
              {correctChoice.text}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}