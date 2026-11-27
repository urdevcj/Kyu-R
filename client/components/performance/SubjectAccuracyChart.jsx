import { cn } from "@/utils/cn";
import ProgressBar from "@/components/ui/ProgressBar";

const ACCURACY_COLOR = (accuracy) => {
  if (accuracy >= 80) return "correct";
  if (accuracy >= 50) return "brand";
  return "error";
};

export default function SubjectAccuracyChart({ data, className }) {
  const sorted = [...data].sort((a, b) => b.accuracy - a.accuracy);

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Accuracy by subject
        </span>
        <p className="text-xs text-neutral-400 dark:text-neutral-500">
          Based on all quiz sessions.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {sorted.map((entry) => (
          <div key={entry.subject} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 truncate">
                {entry.subject}
              </span>

              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={cn(
                    "text-xs font-bold tabular-nums",
                    entry.accuracy >= 80
                      ? "text-correct dark:text-correct/90"
                      : entry.accuracy >= 50
                      ? "text-neutral-900 dark:text-neutral-50"
                      : "text-error dark:text-error/90"
                  )}
                >
                  {entry.accuracy}%
                </span>
                <span className="text-xs text-neutral-400 dark:text-neutral-500">
                  ({entry.questionsAnswered})
                </span>
              </div>
            </div>

            <ProgressBar
              value={entry.accuracy}
              max={100}
              size="sm"
              color={ACCURACY_COLOR(entry.accuracy)}
              aria-label={`${entry.subject}: ${entry.accuracy}% accuracy`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}