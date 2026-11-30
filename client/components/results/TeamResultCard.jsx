import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";
import Avatar from "@/components/ui/Avatar";
import TeamLabel from "@/components/game/TeamLabel";

const PLACEMENT_CONFIG = {
  1: {
    emoji: "🏆",
    label: "Winner",
    container: "border-warning/30 bg-warning/5 dark:border-warning/20 dark:bg-warning/10",
    scoreColor: "text-warning dark:text-warning/90",
  },
  2: {
    emoji: "🥈",
    label: "2nd Place",
    container: "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900",
    scoreColor: "text-neutral-900 dark:text-neutral-50",
  },
  3: {
    emoji: "🥉",
    label: "3rd Place",
    container: "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900",
    scoreColor: "text-neutral-900 dark:text-neutral-50",
  },
};

const DEFAULT_PLACEMENT = {
  emoji: null,
  label: null,
  container: "border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900",
  scoreColor: "text-neutral-900 dark:text-neutral-50",
};

export default function TeamResultCard({
  team,
  placement,
  isCurrentUserTeam = false,
  className,
}) {
  const {
    name,
    color,
    score,
    memberCount,
    members,
    correctCount,
    totalQuestions,
  } = team;

  const placementConfig = PLACEMENT_CONFIG[placement] ?? DEFAULT_PLACEMENT;

  const accuracy =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  const visibleMembers = members?.slice(0, 4) ?? [];
  const hiddenCount = (members?.length ?? 0) - visibleMembers.length;

  return (
    <div
      aria-label={`${placementConfig.label ? `${placementConfig.label}: ` : ""}${name ?? "Team"}, ${score} points`}
      className={cn(
        "flex flex-col gap-4 rounded-2xl border p-4 shadow-[0_0.125rem_0.625rem_rgb(20_20_40/0.035)] transition-all duration-200",
        placementConfig.container,
        isCurrentUserTeam && "ring-2 ring-fuchsia-500/50 ring-offset-2 ring-offset-white dark:ring-fuchsia-400/40 dark:ring-offset-neutral-950",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          {placementConfig.emoji && (
            <span className="text-xl" aria-hidden="true">
              {placementConfig.emoji}
            </span>
          )}
          <TeamLabel color={color} name={name} size="md" />
        </div>

        <div className="flex flex-col items-end gap-0.5">
          <span
            className={cn(
              "text-2xl font-bold tabular-nums leading-none",
              placementConfig.scoreColor
            )}
          >
            {formatScore(score)}
          </span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            points
          </span>
        </div>
      </div>

      {/* Stats row */}
      <div className="flex items-center gap-4 border-t border-neutral-100 pt-3 dark:border-neutral-800">
        {totalQuestions > 0 && (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
              Accuracy
            </span>
            <span
              className={cn(
                "text-sm font-bold tabular-nums",
                accuracy >= 80
                  ? "text-correct dark:text-correct/90"
                  : accuracy >= 50
                  ? "text-neutral-900 dark:text-neutral-50"
                  : "text-error dark:text-error/90"
              )}
            >
              {accuracy}%
            </span>
          </div>
        )}

        {memberCount != null && (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
              Members
            </span>
            <span className="text-sm font-bold tabular-nums text-neutral-900 dark:text-neutral-50">
              {memberCount}
            </span>
          </div>
        )}

        {correctCount != null && totalQuestions > 0 && (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
              Correct
            </span>
            <span className="text-sm font-bold tabular-nums text-neutral-900 dark:text-neutral-50">
              {correctCount} / {totalQuestions}
            </span>
          </div>
        )}
      </div>

      {/* Member avatars */}
      {visibleMembers.length > 0 && (
        <div className="flex items-center gap-1.5">
          <div className="flex -space-x-2">
            {visibleMembers.map((member) => (
              <div
                key={member.userId}
                className="ring-2 ring-white dark:ring-neutral-900 rounded-full"
                title={member.displayName ?? "Unknown"}
              >
                <Avatar
                  src={member.avatarUrl}
                  gravatarUrl={member.gravatarUrl}
                  googlePhotoUrl={member.googlePhotoUrl}
                  name={member.displayName ?? "Unknown"}
                  size="xs"
                />
              </div>
            ))}
          </div>

          {hiddenCount > 0 && (
            <span className="text-xs text-neutral-400 dark:text-neutral-500">
              +{hiddenCount} more
            </span>
          )}
        </div>
      )}
    </div>
  );
}