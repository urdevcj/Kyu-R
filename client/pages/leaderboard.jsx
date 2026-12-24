import { useEffect, useState } from "react";
import KyuIcon from "@/components/icons";
import Link from "next/link";
import Avatar from "../components/ui/Avatar";
import Spinner from "../components/ui/Spinner";
import { getGlobalLeaderboard } from "../services/performance.service";
import { formatCount, formatRank } from "../utils/formatters";

const PAGE_SIZE = 25;

function TrophyIcon({ className = "h-5 w-5" }) {
  return <KyuIcon name="trophy" className={className} />;
}

function RankMark({ rank }) {
  const tone = rank === 1
    ? "bg-amber-400/15 text-amber-600 dark:text-amber-300"
    : rank === 2
      ? "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]"
      : rank === 3
        ? "bg-orange-700/10 text-orange-800 dark:text-orange-300"
        : "text-[var(--md-sys-color-on-surface-variant)]";

  return (
    <span className={`inline-flex h-9 min-w-9 items-center justify-center rounded-xl px-1.5 text-sm font-bold tabular-nums ${tone}`}>
      {rank <= 3 ? <TrophyIcon className="h-4 w-4" /> : formatRank(rank)}
    </span>
  );
}

function PlayerIdentity({ player, compact = false }) {
  return (
    <Link href={`/players/${encodeURIComponent(player.userId)}`} aria-label={`View ${player.displayName || player.username || "player"} profile`} className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
      <Avatar
        userId={player.userId}
        name={player.displayName || player.username || "Player"}
        googlePhotoUrl={player.googlePhotoUrl}
        size={compact ? "md" : "lg"}
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
          {player.displayName || player.username || "Player"}
          {player.isCurrentUser && <span className="ml-1.5 inline-flex rounded-full bg-[var(--md-sys-color-primary-container)] px-2 py-0.5 text-[0.625rem] font-bold text-[var(--md-sys-color-on-primary-container)]">You</span>}
        </p>
        <p className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">@{player.username || "player"}</p>
        <p className="mt-1 text-[0.6875rem] text-[var(--md-sys-color-on-surface-variant)] sm:hidden">
          {formatCount(player.wins)} wins <span aria-hidden="true">·</span> {player.accuracy}% accuracy
        </p>
      </div>
    </Link>
  );
}

function PodiumCard({ player, rank }) {
  const styles = {
    1: "border-amber-400/50 bg-amber-400/[0.07]",
    2: "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]",
    3: "border-orange-700/20 bg-orange-700/[0.035]",
  };

  return (
    <Link href={`/players/${encodeURIComponent(player.userId)}`} aria-label={`Rank ${rank}: ${player.displayName || player.username || "Player"}, ${formatCount(player.totalScore)} points. View public profile.`} className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
    <article className={`kyu-leaderboard-podium-card flex min-w-0 items-center gap-3 rounded-2xl border p-3 sm:flex-col sm:gap-2 sm:px-4 sm:py-4 sm:text-center ${styles[rank]} ${rank === 1 ? "kyu-leaderboard-podium-first" : ""}`}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-surface-container)] text-xs font-bold tabular-nums text-[var(--md-sys-color-on-surface)]">
        #{rank}
      </span>
      <Avatar
        userId={player.userId}
        name={player.displayName || player.username || "Player"}
        googlePhotoUrl={player.googlePhotoUrl}
        size="xl"
      />
      <div className="min-w-0 flex-1 sm:w-full sm:flex-none">
        <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
          {player.displayName || player.username || "Player"}
          {player.isCurrentUser && <span className="ml-1 text-[0.625rem] font-bold text-[var(--md-sys-color-primary)]">You</span>}
        </p>
        <p className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">@{player.username || "player"}</p>
      </div>
      <div className="shrink-0 text-right sm:text-center">
        <p className="text-base font-bold tabular-nums text-[var(--md-sys-color-on-surface)]">{formatCount(player.totalScore)}</p>
        <p className="text-[0.625rem] font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">points</p>
      </div>
    </article>
    </Link>
  );
}

function LeaderboardRow({ player }) {
  return (
    <article className={`kyu-leaderboard-row grid min-w-0 grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xl px-3 py-3 transition-colors sm:grid-cols-[3rem_minmax(0,1fr)_minmax(5rem,0.35fr)_minmax(5rem,0.35fr)_minmax(5rem,0.35fr)] sm:gap-4 sm:px-4 ${player.isCurrentUser ? "border border-[var(--md-sys-color-primary)]/40 bg-[var(--md-sys-color-primary-container)]/35" : "border border-transparent bg-[var(--md-sys-color-surface)] hover:bg-[var(--md-sys-color-surface-container-low)]"}`}>
      <div className="flex justify-center"><RankMark rank={player.rank} /></div>
      <PlayerIdentity player={player} compact />
      <div className="text-right">
        <p className="text-sm font-bold tabular-nums text-[var(--md-sys-color-on-surface)]">{formatCount(player.totalScore)}</p>
        <p className="text-[0.6875rem] text-[var(--md-sys-color-on-surface-variant)] sm:hidden">points</p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold tabular-nums text-[var(--md-sys-color-on-surface)]">{formatCount(player.wins)}</p>
      </div>
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold tabular-nums text-[var(--md-sys-color-on-surface)]">{player.accuracy}%</p>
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
  const podiumOrder = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;
  const myEntryIsVisible = Boolean(leaderboard.myEntry && entries.some((entry) => entry.userId === leaderboard.myEntry.userId));
  const myEntryRank = Number(leaderboard.myEntry?.rank);
  const myEntryRankLabel = Number.isInteger(myEntryRank) && myEntryRank > 0 ? formatRank(myEntryRank) : "—";
  const firstResult = leaderboard.totalPlayers ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastResult = Math.min(page * PAGE_SIZE, leaderboard.totalPlayers);
  const remainingEntries = page === 1 ? entries.slice(3) : entries;

  return (
    <div className="kyu-leaderboard-motion mx-auto w-full max-w-[76rem] space-y-6 pb-8 sm:space-y-8">
      <header className="kyu-leaderboard-header flex flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">
            <TrophyIcon className="h-4 w-4" />
            Global rankings
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">Leaderboard</h1>
          <p className="mt-1.5 max-w-xl text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">
            All-time standings by total points from completed multiplayer games.
          </p>
        </div>
        <div className="flex w-fit items-center gap-3 rounded-xl bg-[var(--md-sys-color-surface-container-low)] px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
            <TrophyIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-lg font-bold tabular-nums text-[var(--md-sys-color-on-surface)]">{formatCount(leaderboard.totalPlayers)}</p>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Ranked players</p>
          </div>
        </div>
      </header>

      {leaderboard.myEntry && !myEntryIsVisible && !loading && !error && (
        <section aria-label="Your leaderboard position" className="kyu-leaderboard-position flex flex-col gap-3 rounded-2xl border border-[var(--md-sys-color-primary)]/35 bg-[var(--md-sys-color-primary-container)]/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-[var(--md-sys-color-surface)] px-2 text-sm font-bold tabular-nums text-[var(--md-sys-color-primary)]">
              {myEntryRankLabel}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Your all-time position</p>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{myEntryRankLabel === "—" ? "Rank unavailable" : "of " + formatCount(leaderboard.totalPlayers) + " public players with completed multiplayer games"}</p>
            </div>
          </div>
          <p className="text-lg font-bold tabular-nums text-[var(--md-sys-color-on-surface)] sm:text-right">
            {formatCount(leaderboard.myEntry.totalScore)} <span className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">points</span>
          </p>
        </section>
      )}

      {loading ? (
        <div role="status" aria-live="polite" aria-atomic="true" aria-busy="true" className="kyu-leaderboard-state flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
          <Spinner size="xl" color="brand" label="Loading global leaderboard" />
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading rankings…</p>
        </div>
      ) : error ? (
        <section role="alert" aria-labelledby="leaderboard-error-title" className="kyu-leaderboard-state flex min-h-64 flex-col items-center justify-center rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-5 text-center">
          <h2 id="leaderboard-error-title" className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">Leaderboard unavailable</h2>
          <p className="mt-2 max-w-md text-sm text-[var(--md-sys-color-on-surface-variant)]">{error}</p>
          <button type="button" onClick={() => setRetryKey((value) => value + 1)} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">
            Try again
          </button>
        </section>
      ) : leaderboard.totalPlayers === 0 ? (
        <section className="kyu-leaderboard-state flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-5 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
            <TrophyIcon className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-[var(--md-sys-color-on-surface)]">No rankings yet</h2>
          <p className="mt-1 max-w-md text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Play a multiplayer game to earn ranking points.</p>
        </section>
      ) : (
        <>
          {podium.length > 0 && (
            <section aria-labelledby="top-players-heading" className="kyu-leaderboard-podium space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 id="top-players-heading" className="text-base font-bold text-[var(--md-sys-color-on-surface)]">Top players</h2>
                  <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">Ranked by points</p>
                </div>
                <span className="rounded-lg bg-[var(--md-sys-color-surface-container)] px-2.5 py-1 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">TOP 3</span>
              </div>
              <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
                {podiumOrder.map((player) => (
                  <PodiumCard key={player.userId} player={player} rank={player.rank} />
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="all-rankings-heading" className="kyu-leaderboard-rankings overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]">
            <div className="flex flex-col gap-1 border-b border-[var(--md-sys-color-outline-variant)] px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
              <div>
                <h2 id="all-rankings-heading" className="text-base font-bold text-[var(--md-sys-color-on-surface)]">{page === 1 ? "All rankings" : "More players"}</h2>
                <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  {formatCount(firstResult)}–{formatCount(lastResult)} of {formatCount(leaderboard.totalPlayers)} players
                </p>
              </div>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">All-time total points</p>
            </div>
            <div className="hidden grid-cols-[3rem_minmax(0,1fr)_minmax(5rem,0.35fr)_minmax(5rem,0.35fr)_minmax(5rem,0.35fr)] items-center gap-4 border-b border-[var(--md-sys-color-outline-variant)] px-4 py-2.5 text-[0.6875rem] font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)] sm:grid">
              <span className="text-center">Rank</span>
              <span>Player</span>
              <span className="text-right">Points</span>
              <span className="text-right">Wins</span>
              <span className="text-right">Accuracy</span>
            </div>
            <div className="kyu-leaderboard-rows space-y-1 p-2 sm:p-3">
              {remainingEntries.length ? remainingEntries.map((player) => (
                <LeaderboardRow key={player.userId} player={player} />
              )) : (
                <p className="px-4 py-7 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">Top three players are shown above.</p>
              )}
            </div>
          </section>

          {leaderboard.totalPages > 1 && (
            <nav className="kyu-leaderboard-pagination flex flex-col gap-3 border-t border-[var(--md-sys-color-outline-variant)] pt-4 sm:flex-row sm:items-center sm:justify-between" aria-label="Leaderboard pagination">
              <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Page {page} of {leaderboard.totalPages}</p>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="min-h-11 flex-1 rounded-full border border-[var(--md-sys-color-outline)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none">
                  Previous
                </button>
                <button type="button" disabled={page >= leaderboard.totalPages || loading} onClick={() => setPage((value) => Math.min(leaderboard.totalPages, value + 1))} className="min-h-11 flex-1 rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none">
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      <details className="kyu-leaderboard-rules group rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
        <summary className="kyu-leaderboard-rules-trigger flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)] [&::-webkit-details-marker]:hidden">
          <span>How rankings are calculated</span>
          <span className="kyu-leaderboard-rules-chevron text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">⌄</span>
        </summary>
        <div className="kyu-leaderboard-rules-panel">
          <div className="kyu-leaderboard-rules-content border-t border-[var(--md-sys-color-outline-variant)] px-4 py-3">
            <p className="text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
              Rankings use all-time points from completed multiplayer room games. Ties are broken by wins, accuracy, correct answers, most recent play, then a consistent final ordering. Accuracy is correct answers divided by all answers across those games. Only players with public profiles and completed multiplayer games are included.
            </p>
          </div>
        </div>
      </details>
    </div>
  );
}

GlobalLeaderboardPage.layout = "main";
