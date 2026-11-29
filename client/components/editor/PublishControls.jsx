import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";

const PUBLISH_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10 2a.75.75 0 0 1 .75.75v5.59l1.95-2.1a.75.75 0 1 1 1.1 1.02l-3.25 3.5a.75.75 0 0 1-1.1 0L6.2 7.26a.75.75 0 1 1 1.1-1.02l1.95 2.1V2.75A.75.75 0 0 1 10 2z" />
    <path d="M5.273 4.5a1.25 1.25 0 0 0-1.205.918l-1.523 5.52a2.25 2.25 0 0 0-.044.502v3.01c0 1.243 1.007 2.25 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-3.01a2.25 2.25 0 0 0-.044-.502l-1.523-5.52A1.25 1.25 0 0 0 14.727 4.5H5.273z" />
  </svg>
);

export default function PublishControls({
  status,
  metaReady = false,
  hasErrors,
  hasUnsavedChanges = false,
  errorCount,
  questionCount,
  onPublish,
  onUnpublish,
  loading = false,
  publishError = null,
  className,
}) {
  const isPublished = status === "published";
  const isDraft = status === "draft";
  const isUnpublished = status === "unpublished";

  const checklist = [
    { label: "Quiz details saved", complete: metaReady },
    { label: "At least one question added", complete: questionCount > 0 },
    { label: "All questions pass validation", complete: questionCount > 0 && !hasErrors },
    { label: "All changes saved", complete: !hasUnsavedChanges },
  ];
  const canPublish = checklist.every((item) => item.complete);

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-neutral-200/80 bg-gradient-to-br from-white via-white to-pink-50/40 p-4 shadow-sm sm:p-5",
        "dark:border-neutral-800 dark:from-neutral-900 dark:via-neutral-900 dark:to-violet-950/20",
        className
      )}
    >
      <div className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          {isPublished ? "Quiz is live" : "Publish quiz"}
        </span>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {isPublished
            ? "Your quiz is visible in the public library."
            : isDraft
            ? "Complete the checklist below to publish."
            : "Fix any issues and republish to make it visible again."}
        </p>
      </div>

      {/* Each requirement reflects the current editor state. */}
      {!isPublished && (
        <ul className="flex flex-col gap-2" aria-label="Publishing requirements">
          {checklist.map((item) => (
            <li key={item.label} className="flex items-start gap-2">
              <span
                className={cn(
                  "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                  item.complete
                    ? "bg-correct/10 text-correct"
                    : "bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500"
                )}
                aria-hidden="true"
              >
                {item.complete ? "✓" : "·"}
              </span>
              <span className={cn(
                "text-xs leading-5",
                item.complete
                  ? "text-neutral-700 dark:text-neutral-300"
                  : "text-neutral-500 dark:text-neutral-400"
              )}>
                {item.label}
              </span>
              <span className="sr-only">{item.complete ? "Complete" : "Incomplete"}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Error summary */}
      {hasErrors && errorCount > 0 && (
        <p className="text-xs text-error">
          {errorCount} {errorCount === 1 ? "question has" : "questions have"} errors that must be fixed before publishing.
        </p>
      )}

      {!metaReady && (
        <p className="text-xs text-warning">Save the required quiz details before publishing.</p>
      )}

      {hasUnsavedChanges && (
        <p className="text-xs text-warning">Save quiz details and every question edit before publishing.</p>
      )}

      {questionCount === 0 && (
        <p className="text-xs text-error">
          Add at least one question before publishing.
        </p>
      )}

      {publishError && (
        <ErrorMessage variant="inline" message={publishError} />
      )}

      {/* Action */}
      {isPublished ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          fullWidth
          onClick={onUnpublish}
          loading={loading}
          disabled={loading}
        >
          Unpublish
        </Button>
      ) : (
        <Button
          type="button"
          variant="primary"
          size="sm"
          fullWidth
          leftIcon={PUBLISH_ICON}
          onClick={onPublish}
          loading={loading}
          disabled={loading || !canPublish}
          title={!canPublish ? "Complete every publishing requirement first" : undefined}
        >
          {isUnpublished ? "Republish" : "Publish"}
        </Button>
      )}
    </div>
  );
}