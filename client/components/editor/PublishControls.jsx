import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";

const PUBLISH_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10 2a.75.75 0 0 1 .75.75v5.59l1.95-2.1a.75.75 0 1 1 1.1 1.02l-3.25 3.5a.75.75 0 0 1-1.1 0L6.2 7.26a.75.75 0 1 1 1.1-1.02l1.95 2.1V2.75A.75.75 0 0 1 10 2z" />
    <path d="M5.273 4.5a1.25 1.25 0 0 0-1.205.918l-1.523 5.52a2.25 2.25 0 0 0-.044.502v3.01c0 1.243 1.007 2.25 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-3.01a2.25 2.25 0 0 0-.044-.502l-1.523-5.52A1.25 1.25 0 0 0 14.727 4.5H5.273z" />
  </svg>
);

const CHECKLIST_ITEMS = [
  "At least one question added",
  "All questions have a correct answer selected",
  "No empty answer choices",
  "Question text present on all questions",
  "Subject and difficulty selected",
];

export default function PublishControls({
  status,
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

  const canPublish = !hasErrors && !hasUnsavedChanges && questionCount > 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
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

      {/* Checklist — shown only for draft and unpublished states */}
      {!isPublished && (
        <ul className="flex flex-col gap-1.5">
          {CHECKLIST_ITEMS.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span
                className={cn(
                  "h-1.5 w-1.5 shrink-0 rounded-full",
                  canPublish ? "bg-correct" : "bg-neutral-300 dark:bg-neutral-600"
                )}
                aria-hidden="true"
              />
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                {item}
              </span>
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
          title={!canPublish ? "Fix all errors before publishing" : undefined}
        >
          {isUnpublished ? "Republish" : "Publish"}
        </Button>
      )}
    </div>
  );
}