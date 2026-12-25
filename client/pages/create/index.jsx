import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import QuizGrid from "../../components/quiz/QuizGrid";
import QuizOwnerActions from "../../components/quiz/QuizOwnerActions";
import { getMyQuizzes } from "../../services/quiz.service";
import { ROUTES } from "../../utils/constants";
import { useUiStore } from "../../store";
import { KyuIcon } from "../../components/icons";

export default function CreateIndexPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const { toast } = useUiStore();

  useEffect(() => {
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const data = await getMyQuizzes();
        setQuizzes(Array.isArray(data) ? data : []);
      } catch (error) {
        const message = error?.message || "Could not load your quizzes.";
        setLoadError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [toast, retryKey]);


  return (
    <div className="kyu-create-list-motion mx-auto flex w-full max-w-[90rem] min-w-0 flex-col gap-7 pb-8 sm:gap-8">
      <header className="flex min-w-0 flex-col justify-between gap-5 rounded-3xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-5 sm:flex-row sm:items-center sm:p-7">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--kyu-purple)]">Creator workspace</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--kyu-ink)] sm:text-3xl">My quizzes</h1>
            {!loading && !loadError && (
              <span className="rounded-lg bg-[var(--color-bg-muted)] px-2.5 py-1 text-sm font-semibold tabular-nums text-[var(--kyu-muted)]">
                {quizzes.length.toLocaleString()}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--kyu-muted)]">Create and manage your quizzes.</p>
        </div>

        <button
          type="button"
          onClick={() => router.push(ROUTES.CREATE + "/new")}
          className="kyu-create-new-button inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-stretch rounded-xl bg-[var(--kyu-purple)] px-5 text-sm font-bold text-white transition-colors hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] sm:self-auto"
        >
          <KyuIcon name="plus" className="h-4 w-4" />
          Create quiz
        </button>
      </header>

      <section aria-label="Your quizzes" aria-busy={loading} className="kyu-create-list-collection min-w-0 space-y-4">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-[var(--kyu-ink)]">Your collection</h2>
          {!loading && !loadError && quizzes.length > 0 && (
            <span className="text-xs font-medium text-[var(--kyu-muted)]">{quizzes.length} {quizzes.length === 1 ? "quiz" : "quizzes"}</span>
          )}
        </div>

        <QuizGrid
          quizzes={quizzes}
          loading={loading}
          error={loadError}
          onRetry={() => setRetryKey((key) => key + 1)}
          emptyVariant="owned"
          emptyMessage="You haven't created any quizzes yet."
          className="kyu-create-quiz-grid"
          renderActions={(quiz) => (
            <QuizOwnerActions
              quiz={quiz}
              onDeleted={() => setQuizzes((prev) => prev.filter((q) => q.id !== quiz.id))}
              onStatusChange={(updated) => setQuizzes((prev) => prev.map((q) => (q.id === updated.id ? { ...q, ...updated } : q)))}
            />
          )}
        />
      </section>
    </div>
  );
}

CreateIndexPage.layout = "main";