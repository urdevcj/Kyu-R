import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import QuizGrid from "../../components/quiz/QuizGrid";
import QuizFilters from "../../components/quiz/QuizFilters";
import QuizSearchBar from "../../components/quiz/QuizSearchBar";
import { useQuizLibrary } from "../../hooks/useQuizLibrary";
import { getActiveSubjects } from "../../services/subject.service";
import { getActiveLanguages } from "../../services/language.service";
import { useUiStore } from "../../store";
import { KyuIcon } from "../../components/icons";
import { ROUTES } from "../../utils/constants";



function firstQueryValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

function parseLibraryQuery(query = {}) {
  const languageValues = Array.isArray(query.languageIds)
    ? query.languageIds
    : query.languageIds == null
      ? []
      : [query.languageIds];

  return {
    subject: String(firstQueryValue(query.subject) ?? ""),
    languageIds: languageValues.map(Number).filter((id) => Number.isSafeInteger(id) && id > 0),
    difficulty: String(firstQueryValue(query.difficulty) ?? ""),
    search: String(firstQueryValue(query.search) ?? ""),
    sort: String(firstQueryValue(query.sort) || "popular"),
  };
}

function buildLibraryQuery(filters = {}) {
  const query = {};
  if (filters.subject) query.subject = String(filters.subject);
  if ((filters.languageIds ?? []).length) query.languageIds = filters.languageIds.map(String);
  if (filters.difficulty) query.difficulty = String(filters.difficulty);
  if (filters.search) query.search = String(filters.search);
  if (filters.sort && filters.sort !== "popular") query.sort = String(filters.sort);
  return query;
}

function buildLibraryHref(filters = {}) {
  const query = new URLSearchParams();
  const values = buildLibraryQuery(filters);
  for (const [key, value] of Object.entries(values)) {
    if (Array.isArray(value)) value.forEach((item) => query.append(key, item));
    else query.set(key, value);
  }
  const queryString = query.toString();
  return queryString ? ROUTES.LIBRARY + "?" + queryString : ROUTES.LIBRARY;
}
export default function LibraryPage() {
  const router = useRouter();
  const initializedFromRoute = useRef(false);
  const [subjects, setSubjects] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [subjectsLoading, setSubjectsLoading] = useState(true);
  const { toast } = useUiStore();
  const {
    quizzes,
    listError,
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
    if (!router.isReady || initializedFromRoute.current) return;
    initializedFromRoute.current = true;
    fetchQuizzes({ ...parseLibraryQuery(router.query), page: 1 });
  }, [router.isReady, router.query, fetchQuizzes]);
  const hasActiveCriteria = Boolean(
    filters.search ||
    filters.subject ||
    (filters.languageIds ?? []).length > 0 ||
    filters.difficulty ||
    (filters.sort && filters.sort !== "popular")
  );

  function replaceLibraryRoute(nextFilters) {
    router.replace(buildLibraryHref(nextFilters), undefined, { shallow: true, scroll: false }).catch(() => {});
  }

  function handleFilter(key, value) {
    applyFilter(key, value);
    replaceLibraryRoute({ ...filters, [key]: value });
  }

  function handleSearch(value) {
    search(value);
    replaceLibraryRoute({ ...filters, search: value });
  }

  function handleResetFilters() {
    resetFilters();
    replaceLibraryRoute({});
  }
  return (
    <div className="kyu-library-motion mx-auto w-full max-w-[90rem] space-y-6 sm:space-y-7">
      <header className="kyu-library-header flex flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--md-sys-color-primary)]">
            YOUR NEXT QUIZ
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl">
            Find your next quiz
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            Search quizzes, topics, or creators. Filter by subject, language, or difficulty.
          </p>
        </div>

        <Link
          href={ROUTES.CREATE}
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--md-sys-color-on-primary)] transition-[filter,box-shadow] hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 sm:self-auto"
        >
          <KyuIcon name="plus" className="h-4 w-4" />
          Create a quiz
        </Link>
      </header>

      <section
        aria-label="Search quizzes"
        className="kyu-library-controls rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5 lg:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[var(--kyu-ink)]">
              Find a quiz
            </h2>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              Start with a keyword, then narrow your results.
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
            onChange={handleSearch}
            onClear={() => handleSearch("")}
            className="w-full"
          />
          <div className="border-t border-[var(--md-sys-color-outline-variant)] pt-4">
            <QuizFilters
              filters={filters}
              subjects={subjects}
              languages={languages}
              loading={subjectsLoading || loading}
              onFilter={handleFilter}
              onReset={handleResetFilters}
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
                Quiz results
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
              onClick={handleResetFilters}
              disabled={loading}
              className="min-h-9 rounded-full px-3 text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear filters
            </button>
          )}
        </div>

        <QuizGrid
          quizzes={quizzes}
          loading={loading && quizzes.length === 0}
          loadingMore={loadingMore}
          error={listError}
          onRetry={() => fetchQuizzes({ ...filters, page: 1 })}
          emptyVariant={hasActiveCriteria ? "search" : "default"}
          emptyMessage={hasActiveCriteria
            ? "No quizzes match those filters. Clear filters or try another search."
            : undefined}
          className="kyu-library-grid"
          returnTo={buildLibraryHref(filters)}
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
