import { useCallback, useEffect, useMemo, useState } from "react";
import { getPublishedQuizzes } from "@/services/quiz.service";
import { cn } from "@/utils/cn";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import Button from "@/components/ui/Button";

const INITIAL_VISIBLE_COUNT = 4;
const PAGE_SIZE = 100;

const SEARCH_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
    <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9z" clipRule="evenodd" />
  </svg>
);

const CHECK_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z" clipRule="evenodd" />
  </svg>
);

const QUIZ_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-10 w-10" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 5.25h.008v.008H12v-.008z" />
  </svg>
);

function QuizOption({ quiz, isSelected, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(quiz.id)}
      aria-pressed={isSelected}
      className={cn(
        "flex min-h-16 w-full items-start gap-3 rounded-[var(--md-sys-shape-corner-medium)] border p-4 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]",
        isSelected
          ? "border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
          : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-high)]"
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className={cn("text-sm font-semibold leading-snug", isSelected ? "text-[var(--md-sys-color-on-primary-container)]" : "text-[var(--md-sys-color-on-surface)]")}>
          {quiz.title}
        </span>
        <span className="flex flex-wrap items-center gap-1.5">
          <SubjectTag subject={quiz.subject} size="sm" />
          <DifficultyBadge difficulty={quiz.difficulty} size="sm" />
          <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {quiz.questionCount} {quiz.questionCount === 1 ? "question" : "questions"}
          </span>
        </span>
      </span>
      {isSelected && <span className="mt-0.5 text-[var(--md-sys-color-primary)]">{CHECK_ICON}</span>}
    </button>
  );
}

export default function QuizSelectionPanel({ selectedQuizIds = [], onToggle, error, className }) {
  const [search, setSearch] = useState("");
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [page, setPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState("");

  const loadPublishedQuizzes = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await getPublishedQuizzes({ page: 1, limit: PAGE_SIZE });
      setQuizzes(result.quizzes);
      setPage(1);
      setHasMorePages(result.hasMore);
    } catch (requestError) {
      console.error("Could not load published quizzes for room creation:", requestError);
      setLoadError(requestError?.message || "Could not load your published quizzes.");
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPublishedQuizzes();
  }, [loadPublishedQuizzes]);

  const filteredQuizzes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return quizzes;
    return quizzes.filter((quiz) => [quiz.title, quiz.subject, quiz.difficulty]
      .some((value) => String(value ?? "").toLocaleLowerCase().includes(query)));
  }, [quizzes, search]);

  const visibleQuizzes = filteredQuizzes.slice(0, visibleCount);
  const selectedCount = selectedQuizIds.length;
  const hasMore = visibleCount < filteredQuizzes.length || hasMorePages;

  const loadMoreQuizzes = useCallback(async () => {
    if (visibleCount < filteredQuizzes.length) {
      setVisibleCount((current) => Math.min(current + INITIAL_VISIBLE_COUNT, filteredQuizzes.length));
      return;
    }
    if (!hasMorePages || loadingMore) return;

    setLoadingMore(true);
    setLoadMoreError("");
    try {
      const nextPage = page + 1;
      const result = await getPublishedQuizzes({ page: nextPage, limit: PAGE_SIZE });
      setQuizzes((current) => {
        const knownIds = new Set(current.map((quiz) => quiz.id));
        return [...current, ...result.quizzes.filter((quiz) => !knownIds.has(quiz.id))];
      });
      setPage(nextPage);
      setHasMorePages(result.hasMore);
      setVisibleCount((current) => current + INITIAL_VISIBLE_COUNT);
    } catch (requestError) {
      console.error("Could not load more community quizzes:", requestError);
      setLoadMoreError(requestError?.message || "Could not load more quizzes. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  }, [visibleCount, filteredQuizzes.length, hasMorePages, loadingMore, page]);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [search]);

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor="room-quiz-search" className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">Search published quizzes</label>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Choose one or more quizzes published by the community.</p>
        </div>
        <span className="inline-flex min-h-7 shrink-0 items-center rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 text-xs font-semibold text-[var(--md-sys-color-on-secondary-container)]" aria-live="polite">
          {selectedCount} selected
        </span>
      </div>

      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3">{SEARCH_ICON}</span>
        <input
          id="room-quiz-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search community quizzes..."
          autoComplete="off"
          spellCheck={false}
          className={cn(
            "min-h-12 w-full rounded-[var(--md-sys-shape-corner-small)] border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] pl-10 pr-4 text-sm",
            "text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]",
            "transition-colors focus:border-[var(--md-sys-color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20"
          )}
        />
      </div>

      {error && <p className="text-sm text-[var(--md-sys-color-error)]">{error}</p>}

      <div className="kyu-scroll-container h-80 overflow-y-auto overscroll-contain rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-2" aria-busy={loading}>
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner size="sm" color="neutral" label="Loading community quizzes..." />
          </div>
        ) : loadError ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center" role="alert">
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">{loadError}</p>
            <Button type="button" variant="secondary" size="sm" onClick={loadPublishedQuizzes}>Try again</Button>
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <EmptyState
              icon={QUIZ_ICON}
              title="No community quizzes yet"
              description={search ? "No published quizzes match your search." : "Published community quizzes will appear here."}
              size="sm"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {visibleQuizzes.map((quiz) => (
              <QuizOption key={quiz.id} quiz={quiz} isSelected={selectedQuizIds.includes(quiz.id)} onToggle={onToggle} />
            ))}
          </div>
        )}
      </div>

      {!loading && !loadError && loadMoreError && <p className="text-sm text-[var(--md-sys-color-error)]" role="alert">{loadMoreError}</p>}

      {!loading && !loadError && hasMore && (
        <div className="flex justify-center">
          <Button type="button" variant="ghost" size="sm" onClick={loadMoreQuizzes} disabled={loadingMore}>
            {loadingMore ? "Loading..." : "See More"}
          </Button>
        </div>
      )}

      {!loading && !loadError && filteredQuizzes.length > 0 && (
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]" aria-live="polite">
          Showing {visibleQuizzes.length} of {filteredQuizzes.length}{hasMorePages ? "+" : ""} community-published {filteredQuizzes.length === 1 ? "quiz" : "quizzes"}.
        </p>
      )}
    </div>
  );
}