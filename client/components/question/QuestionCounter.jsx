import { cn } from "@/utils/cn";

export default function QuestionCounter({
  current,
  total,
  variant = "default",
  showProgress = true,
  className,
}) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0;
  const displayCurrent = Math.min(current, total);

  return (
    <div
      role="group"
      aria-label={`Question ${displayCurrent} of ${total}`}
      className={cn("flex flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-xs font-medium tabular-nums",
            variant === "default" && "text-neutral-500 dark:text-neutral-400",
            variant === "game" && "text-neutral-300 dark:text-neutral-400",
          )}
        >
          Question{" "}
          <span className="font-semibold text-neutral-900 dark:text-neutral-50">
            {displayCurrent}
          </span>{" "}
          of {total}
        </span>

        {showProgress && (
          <span
            aria-hidden="true"
            className={cn(
              "text-xs tabular-nums",
              variant === "default" && "text-neutral-400 dark:text-neutral-500",
              variant === "game" && "text-neutral-400 dark:text-neutral-500",
            )}
          >
            {percentage}%
          </span>
        )}
      </div>

      {showProgress && (
        <div
          role="progressbar"
          aria-valuenow={displayCurrent}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-label={`${percentage}% complete`}
          className={cn(
            "h-2 w-full overflow-hidden rounded-full",
            variant === "default" && "bg-neutral-200 dark:bg-neutral-700",
            variant === "game" && "bg-neutral-700 dark:bg-neutral-700",
          )}
        >
          <div
            className={cn(
              "h-full rounded-full bg-brand-gradient transition-all duration-500 ease-out"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
    </div>
  );
}