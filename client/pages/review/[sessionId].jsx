import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ReviewSessionHeader from "../../components/review/ReviewSessionHeader";
import ReviewQuestionCard from "../../components/review/ReviewQuestionCard";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { getReviewSession } from "../../services/review.service";
import { useUiStore } from "../../store";

export default function ReviewPage() {
  const router = useRouter();
  const { sessionId } = router.query;
  const { toast } = useUiStore();

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!sessionId) return;

    async function load() {
      setLoading(true);
      try {
        const data = await getReviewSession(sessionId);
        setSession(data);
      } catch {
        toast.error("Could not load review session.");
        router.replace("/profile/history");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!session) return null;

  const incorrectQuestions = session.questions.filter(
    (q) => !q.answeredCorrectly
  );

  if (!incorrectQuestions.length) {
    return (
      <EmptyState
        title="Perfect score"
        description="You answered every question correctly. Nothing to review."
        action={{ label: "Back to History", href: "/profile/history" }}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <ReviewSessionHeader session={session} />

      <div className="space-y-4">
        {incorrectQuestions.map((question) => (
          <ReviewQuestionCard key={question.id} question={question} submittedChoiceId={question.submittedChoiceId} />
        ))}
      </div>

      <button
        onClick={() => router.push("/profile/history")}
        className="w-full py-3 rounded-[var(--radius-btn)] border border-[var(--color-border)] text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)] transition-colors touch-target"
      >
        Back to History
      </button>
    </div>
  );
}

ReviewPage.layout = "main";