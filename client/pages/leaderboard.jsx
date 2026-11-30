import { useEffect, useState } from "react";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Spinner from "../components/ui/Spinner";
import { getGlobalLeaderboard } from "../services/performance.service";
import { formatCount, formatRank } from "../utils/formatters";

const PAGE_SIZE = 25;

function TrophyIcon({ className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" />
    </svg>
  );
}

function MedalIcon({ rank, className = "h-5 w-5" }) {
  const colors = {
    1: "text-amber-500",
    2: "text-[var(--md-sys-color-outline)]",
    3: "text-amber-800 dark:text-amber-600",
  };
  return (
    <span className={`inline-flex items-center justify-center ${colors[rank] ?? "text-[var(--md-sys-color-on-surface-variant)]"}`}>
      {rank <= 3 ? <TrophyIcon className={className} /> : <span className="text-sm font-semibold tabular-nums">{rank}</span>}
    </span>
  );
}

function PlayerIdentity({ player, size = "md" }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar
        userId={player.userId}
        name={player.displayName || player.username || "Player"}
        gravatarUrl={player.gravatarUrl}
        googlePhotoUrl={player.googlePhotoUrl}
        size={size}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
          {player.displayName || player.username || "Player"}
          {player.isCurrentUser && <span className="ml-2 text-xs font-medium text-[var(--md-sys-color-primary)]">You</span>}
        </p>
        <p className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
          @{player.username || "player"}
        </p>
      </div>
    </div>
  );
}

function PodiumCard({ player, rank }) {
  const isFirst = rank === 1;
  const rankStyles = {
    1: "border-amber-400/60 bg-amber-400/[0.09]",
    2: "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]",
    3: "border-amber-800/20 bg-amber-800/[0.06] dark:border-amber-600/30",
  };

  return (
    <article className={`relative flex min-w-0 flex-col items-center rounded-[var(--md-sys-shape-corner-extra-large)] border px-3 py-5 text-center ${isFirst ? "sm:-translate-y-3 sm:py-7" : "sm:mt-5"} ${rankStyles[rank]}`}>
      <span className="mb-3 inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-[var(--md-sys-color-surface)] px-2 text-xs font-bold text-[var(--md-sys-color-on-surface)] shadow-sm">
        #{rank}
      </span>
      <Avatar
        userId={player.userId}
        name={player.displayName || player.username || "Player"}
        gravatarUrl={player.gravatarUrl}
        googlePhotoUrl={player.googlePhotoUrl}
        size={isFirst ? "2xl" : "xl"}
        className="ring-4 ring-[var(--md-sys-color-surface)]"
      />
      <p className="mt-3 w-full truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
        {player.displayName || player.username || "Player"}
      </p>
      <p className="mt-0.5 w-full truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
        @{player.username || "player"}
      </p>
      <p className="mt-3 text-xl font-bold tabular-nums text-[var(--md-sys-color-on-surface)]">
        {formatCount(player.totalScore)}
      </p>
      <span className="text-[0.6875rem] font-medium uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">points</span>
    </article>
  );
}

function LeaderboardRow({ player }) {
  const rankTone = player.rank === 1
    ? "text-amber-500"
    : player.rank === 2
      ? "text-[var(--md-sys-color-outline)]"
      : player.rank === 3
        ? "text-amber-800 dark:text-amber-600"
        : "text-[var(--md-sys-color-on-surface-variant)]";

  return (
    <article className={`grid min-w-0 grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-3 rounded-[var(--md-sys-shape-corner-large)] border px-3 py-3 sm:grid-cols-[3rem_minmax(0,1fr)_repeat(3,minmax(5rem,0.55fr))] sm:gap-4 sm:px-4 ${player.isCurrentUser ? "border-[var(--md-sys-color-primary)]/45 bg-[var(--md-sys-color-primary-container)]/35" : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]"}`}>
      <div className={`flex items-center justify-center text-sm font-bold tabular-nums ${rankTone}`}>
        {player.rank <= 3 ? <TrophyIcon className="h-5 w-5" /> : formatRank(player.rank)}
      </div>
      <PlayerIdentity player={player} />
      <div className="text-right">
        <p className="text-sm font-bold tabular-nums text-[var(--md-sys-color-on-surface)]">{formatCount(player.totalScore)}</p>
        <p className="text-[0.6875rem] text-[var(--md-sys-color-on-surface-variant)] sm:hidden">points</p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold tabular-nums text-[var(--md-sys-color-on-surface)]">{formatCount(player.wins)}</p>
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Wins</p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold tabular-nums text-[var(--md-sys-color-on-surface)]">{player.accuracy}%</p>
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Accuracy</p>
      </div>
    </article>
  );
}

export default function GlobalLeaderboardPage() {
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);
  const [leaderboard, setLeaderboard] = useState({
    entries: [],
    myEntry: null,
    totalPlayers: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getGlobalLeaderboard({ page, pageSize: PAGE_SIZE })
      .then((data) => {
        if (!active) return;
        setLeaderboard({
          entries: Array.isArray(data?.entries) ? data.entries : [],
          myEntry: data?.myEntry ?? null,
          totalPlayers: Number(data?.totalPlayers) || 0,
          totalPages: Number(data?.totalPages) || 0,
        });
      })
      .catch((requestError) => {
        if (active) setError(requestError?.message || "We couldn't load the global leaderboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, retryKey]);

  const entries = leaderboard.entries;
  const podium = page === 1 ? entries.slice(0, 3) : [];
  const remainingEntries = page === 1 ? entries.slice(3) : entries;
  const myEntryIsVisible = Boolean(leaderboard.myEntry && entries.some((entry) => entry.userId === leaderboard.myEntry.userId));

  return (
    <div className="mx-auto w-full max-w-[76rem] space-y-7 pb-8 sm:space-y-9">
      <header className="relative isolate overflow-hidden rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-7 sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-[var(--md-sys-color-primary)]/[0.09] blur-3xl" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--md-sys-color-primary)]">
              <TrophyIcon className="h-4 w-4" />
              Community rankings
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl">
              Global leaderboard
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Every completed game adds to your lifetime standing. Keep learning, keep playing, and climb the rankings.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]/80 px-4 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
              <TrophyIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xl font-bold tabular-nums text-[var(--md-sys-color-on-surface)]">{formatCount(leaderboard.totalPlayers)}</p>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Ranked players</p>
            </div>
          </div>
        </div>
      </header>

      {leaderboard.myEntry && !myEntryIsVisible && !loading && !error && (
        <section className="flex flex-col gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-primary)]/35 bg-[var(--md-sys-color-primary-container)]/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-surface)] text-sm font-bold text-[var(--md-sys-color-primary)]">
              {formatRank(leaderboard.myEntry.rank)}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Your current position</p>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">You're ranked among {formatCount(leaderboard.totalPlayers)} public players.</p>
            </div>
          </div>
          <p className="text-lg font-bold tabular-nums text-[var(--md-sys-color-on-surface)] sm:text-right">
            {formatCount(leaderboard.myEntry.totalScore)} <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">points</span>
          </p>
        </section>
      )}

      {loading ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
          <Spinner size="xl" color="brand" label="Loading global leaderboard" />
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading rankings…</p>
        </div>
      ) : error ? (
        <section className="flex min-h-64 flex-col items-center justify-center rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-5 text-center">
          <p className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">Leaderboard unavailable</p>
          <p className="mt-2 max-w-md text-sm text-[var(--md-sys-color-on-surface-variant)]">{error}</p>
          <button type="button" onClick={() => setRetryKey((value) => value + 1)} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">
            Try again
          </button>
        </section>
      ) : leaderboard.totalPlayers === 0 ? (
        <section className="flex min-h-72 flex-col items-center justify-center rounded-[var(--md-sys-shape-corner-extra-large)] border border-dashed border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-5 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
            <TrophyIcon className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-[var(--md-sys-color-on-surface)]">The rankings are waiting</h2>
          <p className="mt-1 max-w-md text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Finish a game to earn your first points and become part of the global leaderboard.</p>
        </section>
      ) : (
        <>
          {podium.length > 0 && (
            <section aria-labelledby="top-players-heading">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">Leading the board</p>
                  <h2 id="top-players-heading" className="mt-1 text-xl font-bold text-[var(--md-sys-color-on-surface)]">Top players</h2>
                </div>
                <Badge variant="brand" style="subtle">Top 3</Badge>
              </div>
              <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
                {[podium[1], podium[0], podium[2]].filter(Boolean).map((player) => (
                  <PodiumCard key={player.userId} player={player} rank={player.rank} />
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="all-rankings-heading" className="space-y-3">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="all-rankings-heading" className="text-xl font-bold text-[var(--md-sys-color-on-surface)]">
                  {page === 1 ? "The rankings" : "More players"}
                </h2>
                <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  Showing {formatCount((page - 1) * PAGE_SIZE + 1)}–{formatCount(Math.min(page * PAGE_SIZE, leaderboard.totalPlayers))} of {formatCount(leaderboard.totalPlayers)}
                </p>
              </div>
              <p className="hidden text-xs text-[var(--md-sys-color-on-surface-variant)] sm:block">Points · Wins · Accuracy</p>
            </div>

            <div className="space-y-2">
              {remainingEntries.length ? remainingEntries.map((player) => (
                <LeaderboardRow key={player.userId} player={player} />
              )) : (
                <p className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-4 py-6 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  The top three are currently leading the board.
                </p>
              )}
            </div>
          </section>

          {leaderboard.totalPages > 1 && (
            <nav className="flex flex-col gap-3 border-t border-[var(--md-sys-color-outline-variant)] pt-5 sm:flex-row sm:items-center sm:justify-between" aria-label="Leaderboard pagination">
              <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Page {page} of {leaderboard.totalPages}</p>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="min-h-11 flex-1 rounded-full border border-[var(--md-sys-color-outline)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none">
                  Previous
                </button>
                <button type="button" disabled={page >= leaderboard.totalPages || loading} onClick={() => setPage((value) => Math.min(leaderboard.totalPages, value + 1))} className="min-h-11 flex-1 rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none">
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      <footer className="rounded-[var(--md-sys-shape-corner-large)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-4 sm:px-5">
        <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">How rankings work</p>
        <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
          Rankings use total points earned in completed games. Ties are resolved by wins, accuracy, and correct answers. Only players with public profiles appear here; private profiles are excluded.
        </p>
      </footer>
    </div>
  );
}

GlobalLeaderboardPage.layout = "main";
