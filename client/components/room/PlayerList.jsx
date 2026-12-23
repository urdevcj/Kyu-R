import { cn } from "@/utils/cn";
import PlayerListItem from "@/components/room/PlayerListItem";
import Spinner from "@/components/ui/Spinner";

export default function PlayerList({
  players,
  hostId,
  currentUserId,
  loading = false,
  playerLimit,
  className,
}) {
  const playerCount = players?.length ?? 0;
  const capacity = playerLimit > 0 ? Math.min((playerCount / playerLimit) * 100, 100) : 0;
  const readinessKnownCount = (players ?? []).filter((player) => player?.isReady !== undefined && player?.isReady !== null).length;
  const readyCount = (players ?? []).filter((player) => player?.isReady === true).length;
  const waitingCount = (players ?? []).filter((player) => player?.isReady === false).length;
  const unreportedCount = Math.max(playerCount - readinessKnownCount, 0);

  return (
    <section
      aria-label="Room players"
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-4 shadow-sm transition-shadow duration-300 sm:p-5",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[var(--color-text)]">Player list</h3>
          <p aria-live="polite" aria-atomic="true" className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            {readinessKnownCount === 0
              ? "Live room participants"
              : unreportedCount > 0
                ? `${readyCount} ready · ${waitingCount} waiting · ${unreportedCount} unreported`
                : `${readyCount} ready · ${waitingCount} waiting`}
          </p>
        </div>
        <span className="rounded-lg bg-[var(--color-brand-light)] px-2.5 py-1.5 text-xs font-bold tabular-nums text-[var(--color-brand)]">
          {playerCount}{playerLimit != null ? ` / ${playerLimit}` : ""}
        </span>
      </div>

      {playerLimit != null && (
        <div className="space-y-1.5">
          <div
            role="progressbar"
            aria-valuenow={playerCount}
            aria-valuemin={0}
            aria-valuemax={playerLimit}
            aria-label={`${playerCount} of ${playerLimit} players joined`}
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-bg-muted)]"
          >
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.2,0,0,1)]",
                capacity >= 100 ? "bg-amber-500" : "bg-[var(--color-brand)]"
              )}
              style={{ width: `${capacity}%` }}
            />
          </div>
          <p className="text-right text-[0.6875rem] text-[var(--color-text-muted)]">
            {Math.max(playerLimit - playerCount, 0)} {playerLimit - playerCount === 1 ? "spot" : "spots"} remaining
          </p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner size="sm" color="neutral" label="Loading players..." />
        </div>
      ) : playerCount === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-9 text-center">
          <p className="text-sm font-medium text-[var(--color-text)]">Waiting for the first player</p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Share the room code to invite others.</p>
        </div>
      ) : (
        <ul role="list" aria-live="polite" aria-relevant="additions removals" className="flex min-w-0 flex-col gap-1">
          {players.map((player) => (
            <PlayerListItem
              key={player.userId}
              player={player}
              isHost={player.userId === hostId}
              isCurrentUser={player.userId === currentUserId}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
