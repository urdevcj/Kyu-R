import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";

const PUBLISH_ICON = <KyuIcon name="upload" className="h-4 w-4" />;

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
        "kyu-publish-controls flex flex-col gap-4 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-none sm:p-5",
        "dark:border-[var(--md-sys-color-outline-variant)] dark:bg-[var(--md-sys-color-surface-container-low)]",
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