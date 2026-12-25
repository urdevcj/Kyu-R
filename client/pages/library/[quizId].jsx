import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import QuizDetail from "../../components/quiz/QuizDetail";
import { useQuizLibrary } from "../../hooks/useQuizLibrary";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { KyuIcon } from "../../components/icons";
import { ROUTES } from "../../utils/constants";

export default function QuizDetailPage() {
  const router = useRouter();
  const { quizId } = router.query;
  const rawReturnTo = Array.isArray(router.query.from) ? router.query.from[0] : router.query.from;
  const libraryHref = typeof rawReturnTo === "string" && /^\/library(?:\?[^#]*)?(?:#.*)?$/.test(rawReturnTo)
    ? rawReturnTo
    : ROUTES.LIBRARY;
  const {
    selectedQuiz,
    detailError,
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
          title={detailError ? "Could not load quiz" : "Quiz not found"}
          description={detailError || "This quiz was removed or is unavailable."}
          action={(
            <div className="flex flex-wrap justify-center gap-3">
              {detailError && (
                <button type="button" onClick={() => fetchQuizDetail(quizId)} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[var(--md-sys-color-outline-variant)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
                  Try again
                </button>
              )}
              <Link href={libraryHref} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition hover:brightness-105 active:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2">
                Back to Library
              </Link>
            </div>
          )}
        />
      </div>
    );
  }

  return (
    <div className="kyu-quiz-detail-page mx-auto w-full max-w-5xl space-y-5 sm:space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
        <Link href={libraryHref} className="rounded-sm font-medium text-[var(--md-sys-color-on-surface-variant)] transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          Community library
        </Link>
        <KyuIcon name="chevronRight" className="h-3.5 w-3.5 text-[var(--md-sys-color-on-surface-variant)]" />
        <span className="min-w-0 truncate font-medium text-[var(--md-sys-color-on-surface)]">Quiz details</span>
      </nav>

      <QuizDetail
        quiz={selectedQuiz}
        onPlay={() => router.push(`/solo/${selectedQuiz.id}`)}
        onDeleted={() => {
          clearSelectedQuiz();
          router.push(libraryHref);
        }}
        onStatusChange={updateSelectedQuiz}
      />
    </div>
  );
}

QuizDetailPage.layout = "main";
