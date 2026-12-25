import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import ReviewSessionHeader from "../../components/review/ReviewSessionHeader";
import ReviewQuestionCard from "../../components/review/ReviewQuestionCard";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { getReviewSession } from "../../services/review.service";

const HISTORY_PATH = "/profile/history";

export default function ReviewPage() {
  const router = useRouter();
  const sessionId = Array.isArray(router.query.sessionId)
    ? router.query.sessionId[0]
    : router.query.sessionId;

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    if (!router.isReady) return;

    if (!sessionId) {
      setLoading(false);
      setError(true);
      return;
    }

    let active = true;

    async function load() {
      setLoading(true);
      setError(false);
      setSession(null);

      try {
        const data = await getReviewSession(sessionId);

        if (!data || !Array.isArray(data.questions)) {
          throw new Error("The review session data is incomplete.");
        }

        if (active) setSession(data);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [router.isReady, sessionId, retryKey]);

  const retry = useCallback(() => {
    setRetryKey((current) => current + 1);
  }, []);

  if (!router.isReady || loading) {
    return (
      <div
        className="flex min-h-[40vh] items-center justify-center"
        role="status"
        aria-label="Loading quiz review"
      >
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <EmptyState
        title="Review unavailable"
        description="Couldn't load this review. Your quiz history is still available."
        action={
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="touch-target min-h-11 rounded-[var(--radius-btn)] bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-[filter] hover:brightness-105 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
            >
              Try again
            </button>
            <Link
              href={HISTORY_PATH}
              className="touch-target inline-flex min-h-11 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--md-sys-color-outline-variant)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
            >
              Back to History
            </Link>
          </div>
        }
      />
    );
  }

  const questions = session.questions.filter(
    (question) => question && typeof question === "object"
  );
  const incorrectQuestions = questions
    .map((question, originalIndex) => ({ question, originalIndex }))
    .filter(({ question }) => question.answeredCorrectly !== true);

  if (!incorrectQuestions.length) {
    return (
      <EmptyState
        title="Perfect score"
        description="All answers correct. Nothing to review."
        action={
          <Link
            href={HISTORY_PATH}
            className="touch-target inline-flex min-h-11 items-center justify-center rounded-[var(--radius-btn)] bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
          >
            Back to History
          </Link>
        }
      />
    );
  }

  return (
    <div className="kyu-review-page mx-auto w-full max-w-3xl space-y-7 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-8">
      <ReviewSessionHeader
        session={session}
        incorrectCount={incorrectQuestions.length}
        totalCount={questions.length}
      />

      <section aria-labelledby="review-questions-heading" className="kyu-review-list space-y-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">
            Questions to revisit
          </p>
          <h2 id="review-questions-heading" className="font-display text-xl font-bold text-[var(--md-sys-color-on-surface)] sm:text-2xl">
            Review your answers
          </h2>
          <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            Compare what you chose with the correct answer and its explanation.
          </p>
        </div>
        <ol className="space-y-4">
          {incorrectQuestions.map(({ question, originalIndex }) => (
            <li key={question.id ?? `review-question-${originalIndex}`} className="list-none">
              <ReviewQuestionCard
                question={question}
                index={originalIndex}
                submittedChoiceId={question.submittedChoiceId}
              />
            </li>
          ))}
        </ol>
      </section>

      <Link
        href={HISTORY_PATH}
        className="touch-target flex min-h-12 w-full items-center justify-center rounded-[var(--radius-btn)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] py-3 text-sm font-semibold text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:border-[var(--md-sys-color-primary)]/40 hover:bg-[var(--md-sys-color-primary-container)] hover:text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
      >
        Back to History
      </Link>
    </div>
  );
}

ReviewPage.layout = "main";
