import { useEffect, useState } from "react";
import Link from "next/link";
import QuizGrid from "../../components/quiz/QuizGrid";
import QuizFilters from "../../components/quiz/QuizFilters";
import QuizSearchBar from "../../components/quiz/QuizSearchBar";
import { useQuizLibrary } from "../../hooks/useQuizLibrary";
import { getActiveSubjects } from "../../services/subject.service";
import { getActiveLanguages } from "../../services/language.service";
import { useUiStore } from "../../store";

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

  return (
    <div className="mx-auto w-full max-w-[90rem] space-y-7 sm:space-y-8">
      <header className="rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-6 sm:px-7 sm:py-8 lg:px-9">

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-[var(--md-sys-color-on-surface-variant)]">
              <span aria-hidden="true" className="kyu-shape-accent kyu-shape-accent--soft h-7 w-7">
                {SPARKLE_ICON}
              </span>
              <span>THE COMMUNITY LIBRARY</span>
            </div>
            <h1 className="md3-headline-large text-[var(--md-sys-color-on-surface)]">
              Find your next challenge.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Explore community-made quizzes, discover new topics, and put your knowledge to the test.
            </p>
          </div>

          <Link
            href="/create"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--md-sys-color-on-primary)] shadow-[var(--md-sys-elevation-level1)] transition-shadow hover:shadow-[var(--md-sys-elevation-level2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="h-4 w-4">
              <path fillRule="evenodd" d="M10 3a.75.75 0 0 1 .75.75v5.5h5.5a.75.75 0 0 1 0 1.5h-5.5v5.5a.75.75 0 0 1-1.5 0v-5.5h-5.5a.75.75 0 0 1 0-1.5h5.5v-5.5A.75.75 0 0 1 10 3Z" clipRule="evenodd" />
            </svg>
            Create a quiz
          </Link>
        </div>
      </header>

      <section aria-label="Search and filter quizzes" className="rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Explore quizzes</h2>
          <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">Search by title or narrow the results with filters.</p>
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

      <section aria-label="Quiz results" aria-busy={loading} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="md3-title-large text-[var(--md-sys-color-on-surface)]">Community quizzes</h2>
            <p className="mt-0.5 break-words text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-live="polite" aria-atomic="true">
              {filters.search ? `Results for “${filters.search}”` : "Hand-picked knowledge, made by the community."}
              {Number.isFinite(total) ? ` · ${total.toLocaleString()} ${total === 1 ? "quiz" : "quizzes"}` : ""}
            </p>
          </div>
        </div>

        <QuizGrid quizzes={quizzes} loading={loading && quizzes.length === 0} loadingMore={loadingMore} />

        {hasMore && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={fetchNextPage}
              disabled={loading}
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
