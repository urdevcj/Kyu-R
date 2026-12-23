import Link from "next/link";
import KyuIcon from "@/components/icons";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime, formatCount } from "@/utils/formatters";
import { cn } from "@/utils/cn";

export default function ReviewSessionHeader({
  session,
  incorrectCount,
  totalCount,
  className,
}) {
  const {
    quizTitle,
    playedAt,
    gameMode,
  } = session;

  const hasBack = true;

  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {/* Back navigation */}
      <Link
        href={ROUTES.HISTORY}
        className={cn(
          "flex w-fit items-center gap-1.5 text-sm text-neutral-500 transition-colors",
          "hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-50",
          "focus-visible:outline-none focus-visible:underline"
        )}
      >
        <KyuIcon name="chevronLeft" className="h-4 w-4" />
        Back to history
      </Link>

      {/* Header content */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-brand"><KyuIcon name="review" className="h-4 w-4 shrink-0" /></span>
            <span className="text-xs font-semibold uppercase tracking-wide text-brand dark:text-brand/80">
              Smart Review
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 sm:text-3xl">
            {quizTitle ?? "Quiz Review"}
          </h1>
        </div>

        {/* Session meta */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-neutral-200/80 bg-neutral-50/80 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/70">
          {playedAt && (
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              Played {formatRelativeTime(playedAt)}
            </span>
          )}

          {gameMode && (
            <span className="text-sm capitalize text-neutral-500 dark:text-neutral-400">
              {gameMode} mode
            </span>
          )}

          {incorrectCount != null && totalCount != null && (
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-error">
                {incorrectCount}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-neutral-900 dark:text-neutral-50">
                {totalCount}
              </span>{" "}
              {totalCount === 1 ? "question" : "questions"} to review
            </span>
          )}
        </div>
      </div>
    </div>
  );
}