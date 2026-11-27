import { cn } from "@/utils/cn";
import QuizHistoryItem from "@/components/profile/QuizHistoryItem";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";

const HISTORY_ICON = (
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
      d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
    />
  </svg>
);

const LOAD_MORE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06z"
      clipRule="evenodd"
    />
  </svg>
);

export default function QuizHistoryList({
  sessions,
  loading = false,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  className,
}) {
  const isEmpty = !sessions || sessions.length === 0;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
        Quiz history
      </span>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="md" color="neutral" label="Loading history..." />
        </div>
      ) : isEmpty ? (
        <EmptyState
          icon={HISTORY_ICON}
          title="No quiz history yet"
          description="Play your first quiz to see your sessions here."
          size="md"
        />
      ) : (
        <div className="flex flex-col gap-1">
          <ul role="list" className="flex flex-col gap-2">
            {sessions.map((session) => (
              <li key={session.id}>
                <QuizHistoryItem session={session} />
              </li>
            ))}
          </ul>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={LOAD_MORE_ICON}
                onClick={onLoadMore}
                loading={loadingMore}
                disabled={loadingMore}
              >
                Load more
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}