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
  if (loading && (!Array.isArray(quizzes) || quizzes.length === 0)) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" color="brand" label="Loading quizzes..." />
      </div>
    );
  }

  const errorNotice = error ? (
    <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/30 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between">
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
    <div className="space-y-4">
      {errorNotice}
      <ul
      role="list"
      className={cn(
        "grid gap-4",
        !columns && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        columns === 2 && "grid-cols-1 sm:grid-cols-2",
        columns === 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
        columns === 4 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {quizzes.map((quiz) => (
        <li key={quiz.id} className="flex flex-col gap-3">
          <QuizCard quiz={quiz} className="h-full" returnTo={returnTo} />
          {typeof renderActions === "function" ? renderActions(quiz) : null}
        </li>
      ))}
      {loadingMore && (
        <li className="col-span-full flex items-center justify-center gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-5 text-sm text-[var(--md-sys-color-on-surface-variant)]" aria-live="polite">
          <Spinner size="sm" color="brand" label="Loading more quizzes..." />
          Loading more quizzes
        </li>
      )}
      </ul>
    </div>
  );
}