import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime, formatCount } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const BACK_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10z"
      clipRule="evenodd"
    />
  </svg>
);

const REVIEW_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path d="M10.75 16.82A7.462 7.462 0 0 1 10 17c-.25 0-.498-.013-.74-.039l.74-7.154V16.82zM10 2a8 8 0 1 0 0 16A8 8 0 0 0 10 2zM6.07 5.995A6.447 6.447 0 0 1 10 4.5c1.077 0 2.096.264 2.988.733L10 13.927 6.07 5.995z" />
  </svg>
);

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
        {BACK_ICON}
        Back to history
      </Link>

      {/* Header content */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-brand">{REVIEW_ICON}</span>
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