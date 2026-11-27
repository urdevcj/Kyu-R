import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { FinalLeaderboard } from "../../../components/results/FinalLeaderboard";
import { ScoreSummaryCard } from "../../../components/results/ScoreSummaryCard";
import { SmartReviewPrompt } from "../../../components/results/SmartReviewPrompt";
import { ReplayButton } from "../../../components/results/ReplayButton";
import { Spinner } from "../../../components/ui/Spinner";
import { useLeaderboardStore, useAuthStore } from "../../../store";
import { getResultsByRoom } from "../../../services/result.service";
import { useUiStore } from "../../../store";

export default function ResultsPage() {
  const router = useRouter();
  const { roomId } = router.query;
  const { finalRankings } = useLeaderboardStore();
  const { user } = useAuthStore();
  const { toast } = useUiStore();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!roomId) return;

    async function load() {
      setLoading(true);
      try {
        const data = await getResultsByRoom(roomId);
        setResult(data);
      } catch {
        toast.error("Could not load session results.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [roomId]);

  const myEntry = finalRankings.find((r) => r.userId === user?.uid) ?? null;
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
            correct={result?.myCorrect ?? 0}
            total={result?.totalQuestions ?? 0}
          />
        )}

        <FinalLeaderboard rankings={finalRankings} myUserId={user?.uid} />

        <div className="flex flex-col sm:flex-row gap-3">
          {sessionId && (
            <SmartReviewPrompt
              sessionId={sessionId}
              className="flex-1"
            />
          )}
          <ReplayButton
            quizId={result?.quizId}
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