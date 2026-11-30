import { cn } from "@/utils/cn";
import QuizCard from "@/components/quiz/QuizCard";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";

const SEARCH_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607z"
    />
  </svg>
);

const GRID_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25zM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25z"
    />
  </svg>
);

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
  emptyVariant = "default",
  emptyAction,
  emptyMessage,
  renderActions,
  columns,
  className,
}) {
  if (loading && (!Array.isArray(quizzes) || quizzes.length === 0)) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" color="brand" label="Loading quizzes..." />
      </div>
    );
  }

  if (!quizzes || quizzes.length === 0) {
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
          <QuizCard quiz={quiz} className="h-full" />
          {typeof renderActions === "function" ? renderActions(quiz) : null}
        </li>
      ))}
      {loadingMore && (
        <li className="col-span-full flex items-center justify-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 py-5 text-sm text-[var(--color-text-muted)]" aria-live="polite">
          <Spinner size="sm" color="brand" label="Loading more quizzes..." />
          Loading more quizzes
        </li>
      )}
    </ul>
  );
}