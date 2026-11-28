import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import FinalLeaderboard from "../../../components/results/FinalLeaderboard";
import ScoreSummaryCard from "../../../components/results/ScoreSummaryCard";
import SmartReviewPrompt from "../../../components/results/SmartReviewPrompt";
import ReplayButton from "../../../components/results/ReplayButton";
import Spinner from "../../../components/ui/Spinner";
import { useLeaderboardStore, useAuthStore, useUiStore } from "../../../store";
import { getResultsByRoom } from "../../../services/result.service";

export default function ResultsPage() {
  const router = useRouter();
  const { roomId } = router.query;
  const storedRankings = useLeaderboardStore((state) => state.finalRankings);
  const finalRankings = Array.isArray(storedRankings) ? storedRankings : [];
  const user = useAuthStore((state) => state.user);
  const toast = useUiStore((state) => state.toast);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!router.isReady) return;
    if (typeof roomId !== "string" || !roomId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const data = await getResultsByRoom(roomId);
        if (!cancelled) setResult(data);
      } catch {
        if (!cancelled) toast.error("Could not load session results.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [router.isReady, roomId, toast]);

  const myEntry = finalRankings.find((entry) => entry?.userId === user?.uid) ?? null;
  const correctCount = Number.isFinite(result?.myCorrect) ? result.myCorrect : null;
  const totalQuestions = Number.isFinite(result?.totalQuestions) ? result.totalQuestions : null;
  const incorrectCount =
    correctCount !== null && totalQuestions !== null
      ? Math.max(0, totalQuestions - correctCount)
      : 0;
  const sessionId = result?.sessionId ?? null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--color-bg)]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] px-4 py-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-1">
          <h1 className="font-display font-bold text-3xl text-[var(--color-text)]">
            Game Over
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Here's how everyone did.
          </p>
        </div>

        {myEntry && (
          <ScoreSummaryCard
            rank={myEntry.rank}
            score={myEntry.score}
            correctCount={correctCount}
            totalQuestions={totalQuestions}
            totalPlayers={finalRankings.length}
          />
        )}

        <FinalLeaderboard players={finalRankings} currentUserId={user?.uid} />

        <div className="flex flex-col sm:flex-row gap-3">
          {sessionId && incorrectCount > 0 && (
            <SmartReviewPrompt
              sessionId={sessionId}
              incorrectCount={incorrectCount}
              className="flex-1"
            />
          )}
          <ReplayButton
            quizId={result?.quizId}
            gameMode={result?.gameMode}
            disabled={!result?.quizId || !user?.uid}
            className="flex-1"
          />
        </div>

        <button
          onClick={() => router.push("/dashboard")}
          className="w-full py-3 rounded-[var(--radius-btn)] border border-[var(--color-border)] text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] transition-colors touch-target"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

ResultsPage.layout = "none";