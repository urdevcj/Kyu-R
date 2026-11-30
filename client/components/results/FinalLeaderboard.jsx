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

function PodiumCard({ player, rank, isCurrentUser }) {
  const medal = MEDAL_CONFIG[rank];

  return (
    <div
      aria-label={`${medal.label}: ${player.displayName ?? "Unknown"} with ${player.score} points`}
      className={cn(
        "flex min-w-0 flex-col items-center gap-2 rounded-2xl border border-neutral-200/90 p-3 text-center shadow-[0_0.1875rem_0.75rem_rgb(20_20_40/0.045)] sm:p-5",
        "dark:border-neutral-800",
        medal.bg,
        isCurrentUser && "ring-2 ring-fuchsia-500/50 ring-offset-2 ring-offset-[var(--color-bg-subtle)]",
        rank === 1 && "sm:-translate-y-3 sm:pb-7"
      )}
    >
      <span className="text-2xl sm:text-3xl" aria-hidden="true">{medal.emoji}</span>
      <div className={cn("rounded-full ring-4", medal.ringColor)}>
        <Avatar src={player.avatarUrl} gravatarUrl={player.gravatarUrl} googlePhotoUrl={player.googlePhotoUrl} name={player.displayName ?? "Unknown"} size="lg" />
      </div>
      <div className="flex w-full min-w-0 flex-col gap-1">
        <span className="truncate text-xs font-bold text-neutral-900 dark:text-neutral-50 sm:text-sm">
          {player.displayName ?? "Unknown"}
        </span>
        <span className="text-xs font-bold tabular-nums text-neutral-500 dark:text-neutral-400">
          {formatScore(player.score)} pts
        </span>
        {isCurrentUser && <span className="text-[0.625rem] font-bold uppercase tracking-wide text-brand">You</span>}
      </div>
    </div>
  );
}

function ResultRow({ player, rank, isCurrentUser }) {
  return (
    <div
      aria-label={`Rank ${rank}: ${player.displayName ?? "Unknown"}, ${player.score} points`}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-transparent px-3 py-3 transition-colors",
        isCurrentUser && "border-brand/15 bg-brand/5 dark:bg-brand/10"
      )}
    >
      <span className="w-7 shrink-0 text-center text-sm font-bold tabular-nums text-neutral-400 dark:text-neutral-500" aria-hidden="true">{rank}</span>
      <Avatar src={player.avatarUrl} gravatarUrl={player.gravatarUrl} googlePhotoUrl={player.googlePhotoUrl} name={player.displayName ?? "Unknown"} size="sm" />
      <span className={cn("min-w-0 flex-1 truncate text-sm font-medium", isCurrentUser ? "text-brand dark:text-brand/90" : "text-neutral-900 dark:text-neutral-50")}>
        {player.displayName ?? "Unknown"}
        {isCurrentUser && <span className="ml-1.5 text-xs text-brand/60 dark:text-brand/50">(You)</span>}
      </span>
      <span className="shrink-0 text-sm font-bold tabular-nums text-neutral-900 dark:text-neutral-50">{formatScore(player.score)}</span>
    </div>
  );
}

export default function FinalLeaderboard({ players, currentUserId, onShare, className }) {
  const sorted = [...(players ?? [])].sort((a, b) => {
    if (Number.isFinite(a.rank) && Number.isFinite(b.rank)) {
      return a.rank - b.rank;
    }
    return (b.score ?? 0) - (a.score ?? 0);
  });
  const podium = sorted.slice(0, 3);
  const remaining = sorted.slice(3);
  const podiumOrder = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-brand">The scoreboard</p>
          <h2 className="mt-1 text-xl font-bold text-neutral-900 dark:text-neutral-50 sm:text-2xl">Final rankings</h2>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{sorted.length} {sorted.length === 1 ? "player" : "players"} in this match</p>
        </div>
        {onShare && (
          <Button type="button" variant="ghost" size="sm" leftIcon={SHARE_ICON} onClick={onShare}>
            Share
          </Button>
        )}
      </div>

      {podium.length > 0 && (
        <div className={cn(
          "grid items-end gap-2 sm:gap-4",
          podium.length === 1 && "grid-cols-1 max-w-xs mx-auto",
          podium.length === 2 && "grid-cols-2 max-w-xl mx-auto",
          podium.length === 3 && "grid-cols-3"
        )}>
          {podiumOrder.map((player) => {
            const rank = sorted.indexOf(player) + 1;
            return (
              <PodiumCard
                key={player.userId}
                player={player}
                rank={rank}
                isCurrentUser={player.userId === currentUserId}
              />
            );
          })}
        </div>
      )}

      {remaining.length > 0 && (
        <div className="space-y-1 border-t border-neutral-200 pt-4 dark:border-neutral-800">
          <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">Other players</p>
          {remaining.map((player) => {
            const rank = sorted.indexOf(player) + 1;
            return <ResultRow key={player.userId} player={player} rank={rank} isCurrentUser={player.userId === currentUserId} />;
          })}
        </div>
      )}
    </div>
  );
}
