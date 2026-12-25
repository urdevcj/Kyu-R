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
    <div className="kyu-create-page kyu-create-list-motion mx-auto w-full max-w-[90rem] min-w-0 space-y-6 sm:space-y-7">
      <header className="kyu-create-list-header flex min-w-0 flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--md-sys-color-primary)]">
            Creator workspace
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
              My Quizzes
            </h1>
            {!loading && !loadError && (
              <span className="rounded-full bg-[var(--md-sys-color-surface-container-high)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-surface-variant)]">
                {quizzes.length.toLocaleString()}
              </span>
            )}
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            Create quizzes, edit drafts, and manage published ones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push(ROUTES.CREATE + "/new")}
          className="kyu-create-new-button inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] shadow-[var(--md-sys-elevation-level1)] transition-[transform,filter,box-shadow] duration-200 hover:brightness-105 hover:shadow-[var(--md-sys-elevation-level2)] active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 sm:self-auto"
        >
          <KyuIcon name="plus" className="h-4 w-4" />
          New quiz
        </button>
      </header>

      <section aria-label="Your drafts" aria-busy={loading} className="kyu-create-list-collection space-y-4">
        <div className="kyu-create-list-heading flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">
              Your collection
            </h2>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Your quizzes appear here.
            </p>
          </div>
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
              onDeleted={() =>
                setQuizzes((prev) => prev.filter((q) => q.id !== quiz.id))
              }
              onStatusChange={(updated) =>
                setQuizzes((prev) =>
                  prev.map((q) => (q.id === updated.id ? { ...q, ...updated } : q))
                )
              }
            />
          )}
        />
      </section>
    </div>
  );
}

CreateIndexPage.layout = "main";