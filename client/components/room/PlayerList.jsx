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

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Players
        </span>

        <span className="text-xs tabular-nums text-neutral-400 dark:text-neutral-500">
          {playerCount}
          {playerLimit != null && (
            <span> / {playerLimit}</span>
          )}
        </span>
      </div>

      {/* Capacity bar */}
      {playerLimit != null && (
        <div
          role="progressbar"
          aria-valuenow={playerCount}
          aria-valuemin={0}
          aria-valuemax={playerLimit}
          aria-label={`${playerCount} of ${playerLimit} players joined`}
          className="h-1 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800"
        >
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              playerCount >= playerLimit
                ? "bg-error"
                : playerCount >= playerLimit * 0.8
                ? "bg-warning"
                : "bg-brand"
            )}
            style={{ width: `${Math.min((playerCount / playerLimit) * 100, 100)}%` }}
          />
        </div>
      )}

      {/* Player list */}
      {loading ? (
        <div className="flex items-center justify-center py-6">
          <Spinner size="sm" color="neutral" label="Loading players..." />
        </div>
      ) : playerCount === 0 ? (
        <p className="py-2 text-center text-xs text-neutral-400 dark:text-neutral-500">
          Waiting for players to join...
        </p>
      ) : (
        <ul role="list" className="flex flex-col gap-1">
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
    </div>
  );
}