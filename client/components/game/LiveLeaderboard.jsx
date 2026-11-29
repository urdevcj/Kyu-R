import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";
import LeaderboardRow from "@/components/game/LeaderboardRow";
import Spinner from "@/components/ui/Spinner";

const TROPHY_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M10 1c-1.828 0-3.623.149-5.371.435a.75.75 0 0 0-.629.74v.387c-.827.157-1.5.854-1.5 1.75v2.25c0 1.206.9 2.133 2.057 2.235A8.252 8.252 0 0 0 9.25 12.8V15h-.75a2.25 2.25 0 0 0-2.25 2.25v.75H6a.75.75 0 0 0 0 1.5h8a.75.75 0 0 0 0-1.5h-.25v-.75a2.25 2.25 0 0 0-2.25-2.25H10.75v-2.165a8.25 8.25 0 0 0 4.693-4.183 2.244 2.244 0 0 0 2.057-2.235V4.312c0-.896-.673-1.593-1.5-1.75V2.175a.75.75 0 0 0-.629-.74A33.141 33.141 0 0 0 10 1zM2 6.75V4.312c0-.216.144-.374.3-.42a33.883 33.883 0 0 0 .2 4.154C2.175 7.872 2 7.333 2 6.75zm15.7-2.858c.156.046.3.204.3.42v2.438c0 .573-.175 1.112-.5 1.246a33.883 33.883 0 0 0 .2-4.104z"
      clipRule="evenodd"
    />
  </svg>
);

export default function LiveLeaderboard({
  players,
  currentUserId,
  loading = false,
  maxVisible = 5,
  className,
}) {
  const sorted = [...(players ?? [])].sort((a, b) => b.score - a.score);

  const currentUserEntry = sorted.find((p) => p.userId === currentUserId);
  const currentUserRank =
    currentUserEntry != null
      ? sorted.findIndex((p) => p.userId === currentUserId) + 1
      : null;

  // Show top N players. If the current user is outside the top N,
  // append them separately so they can always see their own position.
  const topPlayers = sorted.slice(0, maxVisible);
  const currentUserOutsideTop =
    currentUserRank != null && currentUserRank > maxVisible;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-neutral-200/90 bg-white p-4 shadow-[0_0.1875rem_0.75rem_rgb(20_20_40/0.04)] sm:p-5",
        "dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="rounded-lg bg-gradient-to-br from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 p-2 text-fuchsia-600 dark:text-fuchsia-300">{TROPHY_ICON}</span>
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Leaderboard
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-6">
          <Spinner size="sm" color="neutral" label="Loading leaderboard..." />
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {topPlayers.map((player, index) => (
            <LeaderboardRow
              key={player.userId}
              player={player}
              rank={index + 1}
              isCurrentUser={player.userId === currentUserId}
            />
          ))}

          {/* Separator and current user's row when they're outside the top N. */}
          {currentUserOutsideTop && currentUserEntry && (
            <>
              <div className="my-1 flex items-center gap-2">
                <div className="h-px flex-1 bg-neutral-100 dark:bg-neutral-800" />
                <span className="text-xs text-neutral-400 dark:text-neutral-500">
                  •••
                </span>
                <div className="h-px flex-1 bg-neutral-100 dark:bg-neutral-800" />
              </div>

              <LeaderboardRow
                player={currentUserEntry}
                rank={currentUserRank}
                isCurrentUser
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}