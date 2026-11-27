import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";

const MEDAL_CONFIG = {
  1: { emoji: "🥇", label: "First place", ringColor: "ring-warning/50", bg: "bg-warning/5 dark:bg-warning/10" },
  2: { emoji: "🥈", label: "Second place", ringColor: "ring-neutral-400/50", bg: "bg-neutral-50 dark:bg-neutral-800/50" },
  3: { emoji: "🥉", label: "Third place", ringColor: "ring-orange-400/50", bg: "bg-orange-50/50 dark:bg-orange-900/10" },
};

const SHARE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M13 4.5a2.5 2.5 0 1 1 .702 1.737L6.97 9.604a2.518 2.518 0 0 1 0 .792l6.733 3.367a2.5 2.5 0 1 1-.671 1.341l-6.733-3.367a2.5 2.5 0 1 1 0-3.475l6.733-3.366A2.52 2.52 0 0 1 13 4.5z" />
  </svg>
);

function PodiumCard({ player, rank }) {
  const medal = MEDAL_CONFIG[rank];

  return (
    <div
      aria-label={`${medal.label}: ${player.displayName ?? "Unknown"} with ${player.score} points`}
      className={cn(
        "flex flex-col items-center gap-2 rounded-xl border border-neutral-200 p-4 text-center",
        "dark:border-neutral-800",
        medal.bg
      )}
    >
      <span className="text-2xl" aria-hidden="true">{medal.emoji}</span>

      <div className={cn("rounded-full ring-4", medal.ringColor)}>
        <Avatar
          src={player.avatarUrl}
          name={player.displayName ?? "Unknown"}
          size="lg"
        />
      </div>

      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50 truncate max-w-[100px]">
          {player.displayName ?? "Unknown"}
        </span>
        <span className="text-xs font-bold tabular-nums text-neutral-500 dark:text-neutral-400">
          {formatScore(player.score)} pts
        </span>
      </div>
    </div>
  );
}

function ResultRow({ player, rank, isCurrentUser }) {
  return (
    <div
      aria-label={`Rank ${rank}: ${player.displayName ?? "Unknown"}, ${player.score} points`}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors",
        isCurrentUser && "bg-brand/5 dark:bg-brand/10"
      )}
    >
      <span className="w-6 shrink-0 text-center text-sm font-bold tabular-nums text-neutral-400 dark:text-neutral-500" aria-hidden="true">
        {rank}
      </span>

      <Avatar
        src={player.avatarUrl}
        name={player.displayName ?? "Unknown"}
        size="sm"
      />

      <span className={cn(
        "flex-1 truncate text-sm font-medium",
        isCurrentUser
          ? "text-brand dark:text-brand/90"
          : "text-neutral-900 dark:text-neutral-50"
      )}>
        {player.displayName ?? "Unknown"}
        {isCurrentUser && (
          <span className="ml-1.5 text-xs text-brand/60 dark:text-brand/50">(You)</span>
        )}
      </span>

      <span className="shrink-0 text-sm font-bold tabular-nums text-neutral-900 dark:text-neutral-50" aria-hidden="true">
        {formatScore(player.score)}
      </span>
    </div>
  );
}

export default function FinalLeaderboard({
  players,
  currentUserId,
  onShare,
  className,
}) {
  const sorted = [...(players ?? [])].sort((a, b) => b.score - a.score);
  const podium = sorted.slice(0, 3);
  const remaining = sorted.slice(3);

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-50">
          Final Results
        </h2>

        {onShare && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={SHARE_ICON}
            onClick={onShare}
          >
            Share
          </Button>
        )}
      </div>

      {/* Podium — top 3 */}
      {podium.length > 0 && (
        <div className={cn(
          "grid gap-3",
          podium.length === 1 && "grid-cols-1 max-w-xs mx-auto",
          podium.length === 2 && "grid-cols-2",
          podium.length === 3 && "grid-cols-3",
        )}>
          {podium.map((player, index) => (
            <PodiumCard
              key={player.userId}
              player={player}
              rank={index + 1}
            />
          ))}
        </div>
      )}

      {/* Remaining players */}
      {remaining.length > 0 && (
        <div className="flex flex-col gap-1">
          {remaining.map((player, index) => (
            <ResultRow
              key={player.userId}
              player={player}
              rank={index + 4}
              isCurrentUser={player.userId === currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  );
}