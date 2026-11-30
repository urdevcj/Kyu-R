import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";
import Avatar from "@/components/ui/Avatar";
import ProgressBar from "@/components/ui/ProgressBar";

const RANK_MEDAL = { 1: "🥇", 2: "🥈", 3: "🥉" };

export default function PlayerResultRow({
  player,
  rank,
  isCurrentUser = false,
  showAccuracy = true,
  className,
}) {
  const {
    displayName,
    avatarUrl,
    gravatarUrl,
    googlePhotoUrl,
    score,
    correctCount,
    totalQuestions,
  } = player;

  const accuracy =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  const medal = RANK_MEDAL[rank];

  return (
    <div
      aria-label={`Rank ${rank}: ${displayName ?? "Unknown"}, ${score} points, ${accuracy}% accuracy`}
      className={cn(
        "flex flex-col gap-2.5 rounded-2xl border border-neutral-200/90 p-4 shadow-[0_0.125rem_0.5rem_rgb(20_20_40/0.035)] transition-all duration-200",
        "dark:border-neutral-800",
        isCurrentUser
          ? "border-fuchsia-200/70 bg-gradient-to-r from-pink-500/[0.06] via-fuchsia-500/[0.05] to-violet-500/[0.06] dark:border-fuchsia-400/20 dark:from-pink-400/[0.08] dark:via-fuchsia-400/[0.06] dark:to-violet-400/[0.08]"
          : "bg-white dark:bg-neutral-900",
        className
      )}
    >
      {/* Top row */}
      <div className="flex items-center gap-3">
        {/* Rank */}
        <span
          className="w-7 shrink-0 text-center text-sm font-bold tabular-nums text-neutral-400 dark:text-neutral-500"
          aria-hidden="true"
        >
          {medal ?? rank}
        </span>

        {/* Avatar */}
        <Avatar
          src={avatarUrl}
          gravatarUrl={gravatarUrl}
          googlePhotoUrl={googlePhotoUrl}
          name={displayName ?? "Unknown"}
          size="sm"
        />

        {/* Name */}
        <div className="flex flex-1 flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={cn(
                "truncate text-sm font-semibold",
                isCurrentUser
                  ? "text-fuchsia-700 dark:text-fuchsia-300"
                  : "text-neutral-900 dark:text-neutral-50"
              )}
            >
              {displayName ?? "Unknown"}
            </span>
            {isCurrentUser && (
              <span className="shrink-0 text-xs text-brand/60 dark:text-brand/50">
                (You)
              </span>
            )}
          </div>

          {showAccuracy && totalQuestions > 0 && (
            <span className="text-xs text-neutral-400 dark:text-neutral-500">
              {correctCount} / {totalQuestions} correct
            </span>
          )}
        </div>

        {/* Score */}
        <span
          className={cn(
            "shrink-0 text-sm font-bold tabular-nums",
            isCurrentUser
              ? "text-brand dark:text-brand/90"
              : "text-neutral-900 dark:text-neutral-50"
          )}
          aria-hidden="true"
        >
          {formatScore(score)}
        </span>
      </div>

      {/* Accuracy bar */}
      {showAccuracy && totalQuestions > 0 && (
        <div className="pl-10">
          <ProgressBar
            value={accuracy}
            max={100}
            size="sm"
            color={
              accuracy >= 80
                ? "correct"
                : accuracy >= 50
                ? "brand"
                : "error"
            }
            aria-label={`${accuracy}% accuracy`}
          />
        </div>
      )}
    </div>
  );
}