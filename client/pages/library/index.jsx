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
    <div className="kyu-library-page mx-auto w-full max-w-[90rem] space-y-7 pb-10 sm:space-y-9">
      <header className="kyu-library-hero relative isolate overflow-hidden rounded-[1.75rem] p-6 sm:p-8 lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 -z-10 h-64 w-64 rounded-full border-[2.25rem] border-white/10 sm:h-80 sm:w-80" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-[24%] -z-10 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
        <div className="flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="mb-3 text-xs font-extrabold uppercase tracking-[.12em] text-white/75">QUIZ LIBRARY</p>
            <h1 className="text-balance text-3xl font-extrabold leading-tight tracking-[-.04em] text-white sm:text-4xl lg:text-5xl">
              Find a quiz worth playing.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Browse published quizzes by topic, language, or difficulty.
            </p>
          </div>
          <Link
            href={ROUTES.CREATE}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-[var(--kyu-purple)] shadow-[0_4px_0_rgba(26,20,90,.18)] transition hover:bg-[var(--kyu-purple-hover)] hover:text-white hover:-translate-y-0.5 active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-purple)]"
          >
            <KyuIcon name="plus" className="h-4 w-4" />
            Create a quiz
          </Link>
        </div>
      </header>

      <section
        aria-labelledby="library-search-heading"
        className="kyu-library-search-panel rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 shadow-[0_2px_0_color-mix(in_srgb,var(--kyu-ink)_4%,transparent)] sm:p-6 lg:p-7"
      >
        <div className="mb-5 flex flex-col gap-1">
          <h2 id="library-search-heading" className="text-lg font-extrabold tracking-tight text-[var(--kyu-ink)]">
            Search and filter
          </h2>
          <p className="text-sm text-[var(--kyu-muted)]">Narrow the library to find the right quiz.</p>
        </div>
        <QuizSearchBar
          value={filters.search}
          onChange={handleSearch}
          onClear={() => handleSearch("")}
          className="w-full"
        />
        <div className="mt-5 border-t border-[var(--kyu-border)] pt-5">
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
      </section>

      <section aria-labelledby="library-results-heading" aria-busy={loading} className="kyu-library-results space-y-5">
        <div className="flex flex-col gap-3 border-b border-[var(--kyu-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id="library-results-heading" className="text-2xl font-extrabold tracking-[-.035em] text-[var(--kyu-ink)]">
                {hasActiveCriteria ? "Matching quizzes" : "Browse quizzes"}
              </h2>
              {!loading && Number.isFinite(total) && (
                <span className="rounded-full bg-[var(--kyu-purple-soft)] px-3 py-1 text-xs font-bold tabular-nums text-[var(--kyu-purple)]">
                  {total.toLocaleString()} {total === 1 ? "quiz" : "quizzes"}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]" aria-live="polite" aria-atomic="true">
              {filters.search
                ? `Results for “${filters.search}”`
                : hasActiveCriteria
                  ? "Filtered by your selections."
                  : "Published quizzes from the community."}
            </p>
          </div>
          {hasActiveCriteria && (
            <button
              type="button"
              onClick={handleResetFilters}
              disabled={loading}
              className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-xl px-3 text-sm font-bold text-[var(--kyu-purple)] transition-colors hover:enabled:bg-[var(--kyu-purple-hover)] hover:enabled:text-white active:enabled:bg-[var(--kyu-purple-pressed)] active:enabled:text-white focus-visible:enabled:bg-[var(--kyu-purple-hover)] focus-visible:enabled:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              <KyuIcon name="refresh" className="h-4 w-4" />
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
            ? "No quizzes match these filters. Try a different search or clear your filters."
            : "No published quizzes are available right now."}
          className="kyu-library-grid gap-4 sm:gap-5"
          returnTo={buildLibraryHref(filters)}
        />

        {hasMore && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={fetchNextPage}
              disabled={loading || loadingMore}
              aria-label={loadingMore ? "Loading more quizzes" : "Load more quizzes"}
              className="inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-xl border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] px-6 py-2.5 text-sm font-bold text-[var(--kyu-purple)] transition-colors hover:enabled:border-[var(--kyu-purple)] hover:enabled:bg-[var(--kyu-purple-hover)] hover:enabled:text-white active:enabled:bg-[var(--kyu-purple-pressed)] active:enabled:text-white focus-visible:enabled:bg-[var(--kyu-purple-hover)] focus-visible:enabled:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {loadingMore ? "Loading…" : "Load more quizzes"}
              {!loadingMore && <KyuIcon name="chevronDown" className="h-4 w-4" />}
            </button>
          </div>
        )}
      </section>

      <style jsx global>{`
        .kyu-library-page { color:var(--kyu-ink); }
        .kyu-library-hero {
          background:linear-gradient(118deg,var(--kyu-purple) 0%,color-mix(in srgb,var(--kyu-purple) 78%,var(--kyu-ink)) 100%);
          box-shadow:0 7px 0 color-mix(in srgb,var(--kyu-purple) 13%,transparent),0 18px 42px color-mix(in srgb,var(--kyu-purple) 13%,transparent);
        }
        .kyu-library-search-panel { box-shadow:0 2px 0 color-mix(in srgb,var(--kyu-ink) 4%,transparent); }
        .kyu-library-page .kyu-library-grid > li { min-width:0; }
        .kyu-library-page .kyu-library-grid article { height:100%; }
        @media (max-width:639px) {
          .kyu-library-hero { border-radius:1.4rem; padding:1.375rem; }
          .kyu-library-search-panel { border-radius:1.25rem; }
        }
        @media (prefers-reduced-motion:reduce) {
          .kyu-library-page *,.kyu-library-page *::before,.kyu-library-page *::after { animation:none!important; transition:none!important; }
        }
        :root[data-reduced-motion="true"] .kyu-library-page *,:root[data-reduced-motion="true"] .kyu-library-page *::before,:root[data-reduced-motion="true"] .kyu-library-page *::after { animation:none!important; transition:none!important; }
      `}</style>
    </div>
  );
}

LibraryPage.layout = "main";
