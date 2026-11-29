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
    <div className="mx-auto w-full max-w-3xl space-y-7 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8">
      <ReviewSessionHeader session={session} />

      <div className="space-y-5">
        {incorrectQuestions.map((question) => (
          <ReviewQuestionCard key={question.id} question={question} submittedChoiceId={question.submittedChoiceId} />
        ))}
      </div>

      <button
        onClick={() => router.push("/profile/history")}
        className="min-h-12 w-full rounded-[var(--radius-btn)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] py-3 text-sm font-semibold text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:border-[var(--md-sys-color-primary)]/40 hover:bg-[var(--md-sys-color-primary-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 dark:hover:border-[var(--md-sys-color-primary)]/40 dark:hover:bg-[var(--md-sys-color-primary-container)] touch-target"
      >
        Back to History
      </button>
    </div>
  );
}

ReviewPage.layout = "main";