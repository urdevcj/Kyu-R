import { cn } from "@/utils/cn";
import QuizCard from "@/components/quiz/QuizCard";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import { KyuIcon } from "@/components/icons";

const SEARCH_ICON = <KyuIcon name="search" className="h-5 w-5" />;
const GRID_ICON = <KyuIcon name="grid" className="h-5 w-5" />;

const EMPTY_CONFIGS = {
  search: {
    icon: SEARCH_ICON,
    title: "No quizzes found",
    description: "Try adjusting your search or filters.",
  },
  owned: {
    icon: GRID_ICON,
    title: "No quizzes yet",
    description: "Create your first quiz to get started.",
  },
  default: {
    icon: GRID_ICON,
    title: "No quizzes available",
    description: "Check back later for new content.",
  },
};

function QuizCardSkeleton() {
  return (
    <li className="overflow-hidden rounded-[1.4rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)]" aria-hidden="true">
      <div className="flex min-h-[5.5rem] items-center gap-3 bg-[var(--kyu-purple-soft)] px-5 py-4">
        <span className="h-11 w-11 animate-pulse rounded-2xl bg-[var(--kyu-purple)]/10" />
        <span className="grid flex-1 gap-2">
          <span className="h-2.5 w-24 animate-pulse rounded-full bg-[var(--kyu-purple)]/15" />
          <span className="h-2 w-32 animate-pulse rounded-full bg-[var(--kyu-purple)]/10" />
        </span>
      </div>
      <div className="grid gap-4 p-5">
        <span className="h-5 w-4/5 animate-pulse rounded-md bg-[var(--color-bg-muted)]" />
        <span className="h-3 w-full animate-pulse rounded-md bg-[var(--color-bg-muted)]" />
        <span className="h-3 w-2/3 animate-pulse rounded-md bg-[var(--color-bg-muted)]" />
        <div className="flex gap-2">
          <span className="h-6 w-20 animate-pulse rounded-full bg-[var(--kyu-purple-soft)]" />
          <span className="h-6 w-16 animate-pulse rounded-full bg-[var(--color-bg-muted)]" />
        </div>
        <div className="mt-2 flex items-center gap-3 border-t border-[var(--kyu-border)] pt-4">
          <span className="h-8 w-8 animate-pulse rounded-full bg-[var(--color-bg-muted)]" />
          <span className="h-3 w-24 animate-pulse rounded-full bg-[var(--color-bg-muted)]" />
        </div>
      </div>
    </li>
  );
}

export default function QuizGrid({
  quizzes,
  loading = false,
  loadingMore = false,
  error = null,
  onRetry,
  emptyVariant = "default",
  emptyAction,
  emptyMessage,
  renderActions,
  columns,
  className,
  returnTo,
}) {
  const gridClassName = cn(
    "grid gap-4",
    !columns && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    columns === 2 && "grid-cols-1 sm:grid-cols-2",
    columns === 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    columns === 4 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    className
  );

  if (loading && (!Array.isArray(quizzes) || quizzes.length === 0)) {
    return (
      <div role="status" aria-live="polite" aria-label="Loading quizzes" aria-busy="true">\n        <span className="sr-only">Loading quizzes</span>
        <ul className={gridClassName} role="list">
          {Array.from({ length: columns === 2 ? 2 : 4 }, (_, index) => (
            <QuizCardSkeleton key={index} />
          ))}
        </ul>
      </div>
    );
  }

  const errorNotice = error ? (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--kyu-error)]/30 bg-[var(--kyu-coral-soft)] p-4 text-sm text-[var(--kyu-error)] sm:flex-row sm:items-center sm:justify-between">
      <p>{error}</p>
      {typeof onRetry === "function" && <Button type="button" size="sm" variant="secondary" onClick={() => onRetry()}>Try again</Button>}
    </div>
  ) : null;

  if (!quizzes || quizzes.length === 0) {
    if (errorNotice) return errorNotice;
    const config = EMPTY_CONFIGS[emptyVariant] ?? EMPTY_CONFIGS.default;
    return (
      <EmptyState
        icon={config.icon}
        title={config.title}
        description={emptyMessage ?? config.description}
        action={emptyAction}
        size="md"
      />
    );
  }

  return (
    <div aria-busy={loading || loadingMore} className="space-y-4">
      {errorNotice}
      <ul role="list" className={gridClassName}>
        {quizzes.map((quiz) => (
          <li key={quiz.id} className="flex min-w-0 flex-col gap-3">
            <QuizCard quiz={quiz} className="h-full" returnTo={returnTo} />
            {typeof renderActions === "function" ? renderActions(quiz) : null}
          </li>
        ))}
        {loadingMore && (
          <li className="col-span-full flex items-center justify-center gap-3 rounded-2xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-4 py-5 text-sm font-semibold text-[var(--kyu-muted)]" aria-live="polite">
            <Spinner size="sm" color="brand" label="Loading more quizzes..." />
            Loading more quizzes
          </li>
        )}
      </ul>
    </div>
  );
}
