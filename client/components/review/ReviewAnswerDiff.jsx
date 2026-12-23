import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const WRONG_ICON = <KyuIcon name="error" className="h-4 w-4 shrink-0" />;

const CORRECT_ICON = <KyuIcon name="checkCircle" className="h-4 w-4 shrink-0" />;

const TIMEOUT_ICON = <KyuIcon name="clock" className="h-4 w-4 shrink-0" />;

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