import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import FinalLeaderboard from "../../../components/results/FinalLeaderboard";
import ScoreSummaryCard from "../../../components/results/ScoreSummaryCard";
import SmartReviewPrompt from "../../../components/results/SmartReviewPrompt";
import ReplayButton from "../../../components/results/ReplayButton";
import Spinner from "../../../components/ui/Spinner";
import KyuIcon from "../../../components/icons";
import { useLeaderboardStore, useAuthStore, useUiStore } from "../../../store";
import { getResultsByRoom } from "../../../services/result.service";

export default function ResultsPage() {
  const router = useRouter();
  const { roomId } = router.query;
  const storedRankings = useLeaderboardStore((state) => state.finalRankings);
  const user = useAuthStore((state) => state.user);
  const toast = useUiStore((state) => state.toast);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);

  const finalRankings = Array.isArray(result?.rankings) && result.rankings.length > 0
    ? result.rankings
    : Array.isArray(storedRankings)
      ? storedRankings
      : [];

  useEffect(() => {
    if (!router.isReady) return;
    if (typeof roomId !== "string" || !roomId) {
      setLoading(false);
      setLoadError(true);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(false);
      try {
        const data = await getResultsByRoom(roomId);
        if (!cancelled) setResult(data);
      } catch {
        if (!cancelled) {
          setLoadError(true);
          toast.error("Could not load session results.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [router.isReady, roomId, retryAttempt, toast]);

  const myEntry = finalRankings.find((entry) => entry?.userId === user?.uid) ?? null;
  const correctCount = Number.isFinite(result?.myCorrect) ? result.myCorrect : null;
  const totalQuestions = Number.isFinite(result?.totalQuestions) ? result.totalQuestions : null;
  const incorrectCount =
    correctCount !== null && totalQuestions !== null
      ? Math.max(0, totalQuestions - correctCount)
      : 0;
  const sessionId = result?.sessionId ?? null;
  const hasRankings = finalRankings.length > 0;

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[var(--md-sys-color-surface)] px-4">
        <div className="flex flex-col items-center gap-3">
          <Spinner size="lg" />
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Preparing your results…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="kyu-results-page min-h-[100dvh] bg-[var(--md-sys-color-surface)] px-4 py-6 sm:px-6 sm:py-10">
      <main className="mx-auto w-full max-w-6xl space-y-6 sm:space-y-8">
        <header className="kyu-results-hero relative overflow-hidden rounded-[2rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-8 text-center shadow-sm sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-brand-gradient" />
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-[0_0.5rem_1rem_color-mix(in_srgb,var(--md-sys-color-primary)_20%,transparent)]"><KyuIcon name="trophy" className="h-7 w-7" /></span>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--md-sys-color-primary)]">SESSION RESULTS</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl">Match complete</h1>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
            The session has ended. Here’s the saved final scoreboard and your performance summary.
          </p>
          {myEntry && (
            <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-4 py-2 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
              <KyuIcon name={myEntry.rank === 1 ? "trophy" : "sparkles"} className="h-4 w-4 text-[var(--md-sys-color-primary)]" />
              You finished <span className="text-[var(--md-sys-color-primary)]">#{myEntry.rank}</span>
            </div>
          )}
        </header>

        {myEntry && (
          <section aria-label="Your performance">
            <div className="mb-3 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--md-sys-color-primary)]">Your performance</p>
                <h2 className="mt-1 text-xl font-bold text-[var(--md-sys-color-on-surface)] sm:text-2xl">Your match summary</h2>
              </div>
            </div>
            <ScoreSummaryCard
              rank={myEntry.rank}
              score={myEntry.score}
              correctCount={correctCount}
              totalQuestions={totalQuestions}
              totalPlayers={finalRankings.length}
              quizTitle={result?.quizTitle}
              gameMode={result?.gameMode}
              className="rounded-2xl border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 shadow-sm sm:p-7"
            />
          </section>
        )}

        <section className="kyu-results-leaderboard rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-7">
          {hasRankings ? (
            <FinalLeaderboard players={finalRankings} currentUserId={user?.uid} />
          ) : (
            <div className="py-8 text-center sm:py-12">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-primary)]"><KyuIcon name="chart" className="h-6 w-6" /></span>
              <h2 className="mt-4 text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                {loadError ? "Results are unavailable" : "No final rankings available"}
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
                {loadError
                  ? "We couldn’t retrieve this match’s result details. You can return to your dashboard and try again later."
                  : "The final player rankings weren’t included in this session. Your match may still have ended successfully."}
              </p>
              {loadError && (
                <button type="button" onClick={() => setRetryAttempt((attempt) => attempt + 1)} className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--md-sys-color-outline-variant)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
                  Try again
                </button>
              )}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sessionId && incorrectCount > 0 && (
            <SmartReviewPrompt
              sessionId={sessionId}
              incorrectCount={incorrectCount}
              className="h-full"
            />
          )}
          <ReplayButton
            quizId={result?.quizId}
            gameMode={result?.gameMode}
            disabled={!result?.quizId || !user?.uid}
            className="w-full"
          />
        </section>

        <footer className="flex flex-col-reverse gap-3 border-t border-[var(--md-sys-color-outline-variant)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs text-[var(--md-sys-color-on-surface-variant)] sm:text-left">Well played.</p>
          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-6 py-3 text-sm font-semibold text-[var(--md-sys-color-on-primary)] shadow-sm transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 sm:w-auto"
          >
            Back to Dashboard
          </button>
        </footer>
      </main>
    </div>
  );
}

ResultsPage.layout = "none";
