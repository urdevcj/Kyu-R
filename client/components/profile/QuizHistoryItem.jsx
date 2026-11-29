import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { formatRelativeTime, formatScore } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Badge from "@/components/ui/Badge";
import DifficultyBadge from "@/components/ui/DifficultyBadge";

const GAME_MODE_LABEL = {
  rush: "Rush",
  normal: "Normal",
};

const ACCURACY_COLOR = (accuracy) => {
  if (accuracy >= 80) return "text-correct dark:text-correct/90";
  if (accuracy >= 50) return "text-[var(--color-text)]";
  return "text-error dark:text-error/90";
};

export default function QuizHistoryItem({ session, className }) {
  const {
    id,
    quizId,
    quizTitle,
    playedAt,
    gameMode,
    score,
    rank,
    totalPlayers,
    correctCount,
    totalQuestions,
    difficulty,
  } = session;

  const accuracy =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  const hasReview = correctCount < totalQuestions;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors duration-200 hover:border-[var(--color-brand)]/40",
        "",
        className
      )}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <Link
            href={ROUTES.QUIZ_DETAIL(quizId)}
            className={cn(
              "truncate text-sm font-semibold text-[var(--color-text)]",
              "hover:text-[var(--color-brand)] focus-visible:outline-none focus-visible:underline",
              "transition-colors"
            )}
          >
            {quizTitle ?? "Unknown quiz"}
          </Link>

          <div className="flex flex-wrap items-center gap-1.5">
            {gameMode && (
              <Badge variant="default" style="subtle" size="sm">
                {GAME_MODE_LABEL[gameMode] ?? gameMode}
              </Badge>
            )}
            {difficulty && (
              <DifficultyBadge difficulty={difficulty} size="sm" />
            )}
            <span className="text-xs text-[var(--color-text-muted)]">
              {formatRelativeTime(playedAt)}
            </span>
          </div>
        </div>

        {/* Score */}
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="text-sm font-bold tabular-nums text-[var(--color-text)]">
            {formatScore(score)}
          </span>
          {rank != null && totalPlayers != null && (
            <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
              #{rank} / {totalPlayers}
            </span>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between gap-4 border-t border-[var(--color-border)] pt-2.5">
        <div className="flex items-center gap-4">
          {totalQuestions > 0 && (
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-[var(--color-text-muted)]">
                Accuracy
              </span>
              <span
                className={cn(
                  "text-sm font-bold tabular-nums",
                  ACCURACY_COLOR(accuracy)
                )}
              >
                {accuracy}%
              </span>
            </div>
          )}

          {totalQuestions > 0 && (
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-[var(--color-text-muted)]">
                Correct
              </span>
              <span className="text-sm font-bold tabular-nums text-[var(--color-text)]">
                {correctCount} / {totalQuestions}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {hasReview && (
            <Link
              href={ROUTES.REVIEW(id)}
              className={cn(
                "text-xs font-semibold text-[var(--color-brand)] transition-colors",
                "hover:text-[var(--color-brand)]/80 focus-visible:outline-none focus-visible:underline",
                ""
              )}
            >
              Review
            </Link>
          )}

          <Link
            href={ROUTES.ROOM_CREATE}
            className={cn(
              "text-xs font-medium text-neutral-500 transition-colors",
              "hover:text-neutral-900 focus-visible:outline-none focus-visible:underline",
              "dark:text-neutral-400 dark:hover:text-neutral-50"
            )}
          >
            Play again
          </Link>
        </div>
      </div>
    </div>
  );
}