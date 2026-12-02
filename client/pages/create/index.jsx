import { useEffect, useState } from "react";
import { useSocket } from "../../hooks/useSocket";
import { useRouter } from "next/router";
import QuizGrid from "../../components/quiz/QuizGrid";
import QuizOwnerActions from "../../components/quiz/QuizOwnerActions";
import { getMyQuizzes } from "../../services/quiz.service";
import { ROUTES } from "../../utils/constants";
import { useUiStore } from "../../store";

export default function CreateIndexPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();
  const { subscribe } = useSocket();

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getMyQuizzes();
        setQuizzes(Array.isArray(data) ? data : []);
      } catch {
        toast.error("Could not load your quizzes.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [toast]);

  useEffect(() => {
    let timer = null;
    let active = true;
    const unsubscribe = subscribe("quizzes:changed", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(async () => {
        try {
          const data = await getMyQuizzes();
          if (active) setQuizzes(Array.isArray(data) ? data : []);
        } catch {
          if (active) toast.error("Could not refresh your quizzes.");
        }
      }, 180);
    });

    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [subscribe, toast]);

  return (
    <div className="kyu-create-list-motion mx-auto w-full max-w-[90rem] min-w-0 space-y-6 sm:space-y-7">
      <header className="kyu-create-list-header flex min-w-0 flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--md-sys-color-primary)]">
            Creator workspace
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
              My Quizzes
            </h1>
            {!loading && (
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
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
            <path fillRule="evenodd" d="M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z" clipRule="evenodd" />
          </svg>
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