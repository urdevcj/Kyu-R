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
  if (accuracy >= 80) return "text-[var(--kyu-gold)]";
  if (accuracy >= 50) return "text-[var(--kyu-ink)]";
  return "text-[var(--kyu-error)]";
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
        "flex flex-col gap-3 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 transition-colors duration-200 hover:border-[var(--kyu-purple)]/40",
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
              "-mx-1 truncate rounded-md px-1 py-0.5 text-left text-sm font-semibold text-[var(--kyu-ink)] transition-colors",
              "hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]"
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
            <span className="text-xs text-[var(--kyu-muted)]">
              {formatRelativeTime(playedAt)}
            </span>
          </div>
        </div>

        {/* Score */}
        <div className="flex shrink-0 flex-col items-end gap-0.5">
          <span className="text-sm font-bold tabular-nums text-[var(--kyu-ink)]">
            {formatScore(score)}
          </span>
          {rank != null && totalPlayers != null && (
            <span className="text-xs tabular-nums text-[var(--kyu-muted)]">
              #{rank} / {totalPlayers}
            </span>
          )}
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center justify-between gap-4 border-t border-[var(--kyu-border)] pt-2.5">
        <div className="flex items-center gap-4">
          {totalQuestions > 0 && (
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-[var(--kyu-muted)]">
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
              <span className="text-xs text-[var(--kyu-muted)]">
                Correct
              </span>
              <span className="text-sm font-bold tabular-nums text-[var(--kyu-ink)]">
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
                "rounded-md px-2 py-1 text-xs font-semibold text-[var(--color-brand)] transition-colors",
                "hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]"
              )}
            >
              Review
            </Link>
          )}

          <Link
            href={ROUTES.ROOM_CREATE}
            className={cn(
              "rounded-md px-2 py-1 text-xs font-medium text-[var(--kyu-muted)] transition-colors",
              "hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]"
            )}
          >
            Play again
          </Link>
        </div>
      </div>
    </div>
  );
}