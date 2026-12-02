import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import QuizDetail from "../../components/quiz/QuizDetail";
import { useQuizLibrary } from "../../hooks/useQuizLibrary";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { useSocket } from "../../hooks/useSocket";

export default function QuizDetailPage() {
  const router = useRouter();
  const { subscribe } = useSocket();
  const { quizId } = router.query;
  const {
    selectedQuiz,
    loading,
    fetchQuizDetail,
    updateSelectedQuiz,
    clearSelectedQuiz,
  } = useQuizLibrary();

  useEffect(() => {
    if (!router.isReady || typeof quizId !== "string") return;
    fetchQuizDetail(quizId);
    return () => clearSelectedQuiz();
  }, [router.isReady, quizId, fetchQuizDetail, clearSelectedQuiz]);

  useEffect(() => {
    if (!router.isReady || typeof quizId !== "string") return undefined;
    let timer = null;
    let active = true;
    const unsubscribe = subscribe("quizzes:changed", (event = {}) => {
      if (String(event.quizId) !== String(quizId)) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (active) fetchQuizDetail(quizId);
      }, 180);
    });

    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [router.isReady, quizId, subscribe, fetchQuizDetail]);

  if (!router.isReady || loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center" role="status" aria-label="Loading quiz details">
        <Spinner size="lg" color="brand" label="Loading quiz details..." />
      </div>
    );
  }

  if (!selectedQuiz) {
    return (
      <div className="mx-auto flex min-h-[45vh] w-full max-w-3xl items-center justify-center rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4">
        <EmptyState
          title="Quiz not found"
          description="This quiz was removed or is unavailable."
          action={(
            <Link href="/library" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition hover:brightness-105 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
              Back to Library
            </Link>
          )}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 sm:space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link href="/library" className="rounded-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          Community library
        </Link>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" className="h-3.5 w-3.5 text-[var(--md-sys-color-on-surface-variant)]">
          <path d="m6 3 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="min-w-0 truncate font-medium text-[var(--md-sys-color-on-surface)]">Quiz details</span>
      </nav>

      <QuizDetail
        quiz={selectedQuiz}
        onPlay={() => router.push(`/solo/${selectedQuiz.id}`)}
        onDeleted={() => {
          clearSelectedQuiz();
          router.push("/library");
        }}
        onStatusChange={updateSelectedQuiz}
      />
    </div>
  );
}

QuizDetailPage.layout = "main";
