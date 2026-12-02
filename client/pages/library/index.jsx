import { useEffect, useState } from "react";
import Link from "next/link";
import QuizGrid from "../../components/quiz/QuizGrid";
import QuizFilters from "../../components/quiz/QuizFilters";
import QuizSearchBar from "../../components/quiz/QuizSearchBar";
import { useQuizLibrary } from "../../hooks/useQuizLibrary";
import { getActiveSubjects } from "../../services/subject.service";
import { getActiveLanguages } from "../../services/language.service";
import { useUiStore } from "../../store";
import { useSocket } from "../../hooks/useSocket";

const SPARKLE_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" className="h-4 w-4">
    <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
  </svg>
);

export default function LibraryPage() {
  const [subjects, setSubjects] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const { toast } = useUiStore();
  const { subscribe } = useSocket();
  const {
    quizzes,
    loading,
    loadingMore,
    total,
    hasMore,
    filters,
    fetchQuizzes,
    fetchNextPage,
    applyFilter,
    search,
    resetFilters,
  } = useQuizLibrary();

  useEffect(() => {
    let active = true;

    async function loadLibraryData() {
      fetchQuizzes({ page: 1 });
      setSubjectsLoading(true);
      try {
        const [result, languageResult] = await Promise.all([
          getActiveSubjects(),
          getActiveLanguages(),
        ]);
        if (active) {
          setSubjects(Array.isArray(result) ? result : []);
          setLanguages(Array.isArray(languageResult) ? languageResult : []);
        }
      } catch (error) {
        if (active) {
          setSubjects([]);
          setLanguages([]);
          toast?.error?.(error?.message || "Could not load subjects.");
        }
      } finally {
        if (active) setSubjectsLoading(false);
      }
    }

    loadLibraryData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let timer = null;
    let active = true;
    const unsubscribe = subscribe("quizzes:changed", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (active) fetchQuizzes({ page: 1 });
      }, 180);
    });

    return () => {
      active = false;
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, [subscribe, fetchQuizzes]);

  const hasActiveCriteria = Boolean(
    filters.search ||
    filters.subject ||
    (filters.languageIds ?? []).length > 0 ||
    filters.difficulty ||
    (filters.sort && filters.sort !== "popular")
  );

  return (
    <div className="kyu-library-motion mx-auto w-full max-w-[90rem] space-y-6 sm:space-y-7">
      <header className="kyu-library-header flex flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--md-sys-color-primary)]">
            Community catalog
          </p>
          <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
            Find a quiz to play.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--md-sys-color-on-primary)] transition-[filter,box-shadow] hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 sm:self-auto"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
            <path fillRule="evenodd" d="M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z" clipRule="evenodd" />
          </svg>
          Create a quiz
        </Link>
      </header>

      <section
        aria-label="Search quizzes"
        className="kyu-library-controls rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5 lg:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="md3-title-large text-[var(--md-sys-color-on-surface)]">
              Find a quiz
            </h1>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Search by title or filter by topic.
            </p>
          </div>
          {hasActiveCriteria && (
            <span className="rounded-full bg-[var(--md-sys-color-primary)]/10 px-3 py-1 text-xs font-medium text-[var(--md-sys-color-primary)]">
              Filters active
            </span>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <QuizSearchBar
            value={filters.search}
            onChange={(value) => search(value)}
            onClear={() => search("")}
            className="w-full"
          />
          <div className="border-t border-[var(--md-sys-color-outline-variant)] pt-4">
            <QuizFilters
              filters={filters}
              subjects={subjects}
              languages={languages}
              loading={subjectsLoading || loading}
              onFilter={applyFilter}
              onReset={resetFilters}
              className="w-full"
            />
          </div>
        </div>
      </section>

      <section aria-label="Quiz results" aria-busy={loading} className="kyu-library-results space-y-4">
        <div className="kyu-library-results-heading flex flex-wrap items-end justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] pb-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="md3-title-large text-[var(--md-sys-color-on-surface)]">
                Community quizzes
              </h2>
              {Number.isFinite(total) && (
                <span className="rounded-full bg-[var(--md-sys-color-surface-container-high)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-surface-variant)]">
                  {total.toLocaleString()}
                </span>
              )}
            </div>
            <p
              className="mt-1 break-words text-xs text-[var(--md-sys-color-on-surface-variant)]"
              aria-live="polite"
              aria-atomic="true"
            >
              {filters.search
                ? `Matching “${filters.search}”`
                : hasActiveCriteria
                  ? "Results based on your selected filters."
                  : "Published community quizzes."}
            </p>
          </div>
          {hasActiveCriteria && (
            <button
              type="button"
              onClick={resetFilters}
              disabled={loading}
              className="min-h-9 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Reset search
            </button>
          )}
        </div>

        <QuizGrid
          quizzes={quizzes}
          loading={loading && quizzes.length === 0}
          loadingMore={loadingMore}
          emptyVariant={hasActiveCriteria ? "search" : "default"}
          emptyMessage={hasActiveCriteria
            ? "No quizzes match your search or filters. Try changing a keyword or clearing some filters."
            : undefined}
          className="kyu-library-grid"
        />

        {hasMore && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={fetchNextPage}
              disabled={loading || loadingMore}
              aria-label={loadingMore ? "Loading more quizzes" : "Load more quizzes"}
              className="inline-flex min-h-11 w-full max-w-xs items-center justify-center rounded-full border border-[var(--md-sys-color-outline)] bg-transparent px-6 py-2.5 text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {loadingMore ? "Loading…" : "Load more quizzes"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

LibraryPage.layout = "main";
