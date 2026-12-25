import { useCallback, useEffect, useMemo, useState } from "react";
import KyuIcon from "@/components/icons";
import { getPublishedQuizzes } from "@/services/quiz.service";
import { cn } from "@/utils/cn";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import Button from "@/components/ui/Button";

const INITIAL_VISIBLE_COUNT = 4;
const PAGE_SIZE = 100;

const SEARCH_ICON = <KyuIcon name="search" className="h-4 w-4 text-[var(--kyu-muted)]" />;

const CHECK_ICON = <KyuIcon name="check" className="h-4 w-4 shrink-0" />;

const QUIZ_ICON = <KyuIcon name="quiz" className="h-10 w-10" />;

function QuizOption({ quiz, isSelected, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(quiz.id)}
      aria-pressed={isSelected}
      className={cn(
        "flex min-h-16 w-full items-start gap-3 rounded-[.875rem] border p-4 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)]",
        isSelected
          ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple-soft)] text-[#30278f]"
          : "border-[var(--kyu-border)] bg-[var(--kyu-card)] hover:border-[var(--kyu-border-strong)] hover:bg-[var(--color-bg-muted)]"
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className={cn("text-sm font-semibold leading-snug", isSelected ? "text-[#30278f]" : "text-[var(--kyu-ink)]")}>
          {quiz.title}
        </span>
        <span className="flex flex-wrap items-center gap-1.5">
          <SubjectTag subject={quiz.subject} size="sm" />
          <DifficultyBadge difficulty={quiz.difficulty} size="sm" />
          <span className="text-xs text-[var(--kyu-muted)]">
            {quiz.questionCount} {quiz.questionCount === 1 ? "question" : "questions"}
          </span>
        </span>
      </span>
      {isSelected && <span className="mt-0.5 text-[var(--kyu-purple)]">{CHECK_ICON}</span>}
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
          <label htmlFor="room-quiz-search" className="text-sm font-medium text-[var(--kyu-ink)]">Search published quizzes</label>
          <p className="text-sm text-[var(--kyu-muted)]">Choose one or more quizzes published by the community.</p>
        </div>
        <span className="inline-flex min-h-7 shrink-0 items-center rounded-full bg-[var(--kyu-teal-soft)] px-3 text-xs font-semibold text-[#145b46]" aria-live="polite">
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
            "min-h-12 w-full rounded-[.625rem] border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] pl-10 pr-4 text-sm",
            "text-[var(--kyu-ink)] placeholder:text-[var(--kyu-muted)]",
            "transition-colors focus:border-[var(--kyu-purple)] focus:outline-none focus:ring-2 focus:ring-[var(--kyu-purple)]/20"
          )}
        />
      </div>

      {error && <p className="text-sm text-[var(--kyu-error)]">{error}</p>}

      <div className="kyu-scroll-container h-80 overflow-y-auto overscroll-contain rounded-[.875rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-2" aria-busy={loading}>
        {loading ? (
          <div className="flex h-full items-center justify-center">
            <Spinner size="sm" color="neutral" label="Loading community quizzes..." />
          </div>
        ) : loadError ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center" role="alert">
            <p className="text-sm text-[var(--kyu-muted)]">{loadError}</p>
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

      {!loading && !loadError && loadMoreError && <p className="text-sm text-[var(--kyu-error)]" role="alert">{loadMoreError}</p>}

      {!loading && !loadError && hasMore && (
        <div className="flex justify-center">
          <Button type="button" variant="ghost" size="sm" onClick={loadMoreQuizzes} disabled={loadingMore}>
            {loadingMore ? "Loading..." : "See More"}
          </Button>
        </div>
      )}

      {!loading && !loadError && filteredQuizzes.length > 0 && (
        <p className="text-xs text-[var(--kyu-muted)]" aria-live="polite">
          Showing {visibleQuizzes.length} of {filteredQuizzes.length}{hasMorePages ? "+" : ""} community-published {filteredQuizzes.length === 1 ? "quiz" : "quizzes"}.
        </p>
      )}
    </div>
  );
}