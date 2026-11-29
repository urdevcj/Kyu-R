import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import DraftSaveIndicator from "@/components/editor/DraftSaveIndicator";
import QuizStatusBadge from "@/components/quiz/QuizStatusBadge";

const PREVIEW_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />
    <path
      fillRule="evenodd"
      d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41zM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"
      clipRule="evenodd"
    />
  </svg>
);

const PUBLISH_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10 2a.75.75 0 0 1 .75.75v5.59l1.95-2.1a.75.75 0 1 1 1.1 1.02l-3.25 3.5a.75.75 0 0 1-1.1 0L6.2 7.26a.75.75 0 1 1 1.1-1.02l1.95 2.1V2.75A.75.75 0 0 1 10 2z" />
    <path d="M5.273 4.5a1.25 1.25 0 0 0-1.205.918l-1.523 5.52a2.25 2.25 0 0 0-.044.502v3.01c0 1.243 1.007 2.25 2.25 2.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-3.01a2.25 2.25 0 0 0-.044-.502l-1.523-5.52A1.25 1.25 0 0 0 14.727 4.5H5.273z" />
  </svg>
);

const UNPUBLISH_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22z"
      clipRule="evenodd"
    />
  </svg>
);

export default function EditorToolbar({
  status,
  saveState,
  hasErrors,
  publishDisabledReason = "",
  onPreview,
  onPublish,
  onUnpublish,
  disabled = false,
  className,
}) {
  const isPublished = status === "published";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 bg-white/95 px-3 py-3 shadow-sm backdrop-blur sm:px-5 dark:border-neutral-800",
        "dark:bg-neutral-950/95",
        className
      )}
    >
      {/* Left — status and save state */}
      <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
        <QuizStatusBadge status={status} size="sm" />
        <DraftSaveIndicator state={saveState} />
      </div>

      {/* Right — actions */}
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          leftIcon={PREVIEW_ICON}
          onClick={onPreview}
          disabled={disabled}
        >
          Preview
        </Button>

        {isPublished ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={UNPUBLISH_ICON}
            onClick={onUnpublish}
            disabled={disabled}
          >
            Unpublish
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={PUBLISH_ICON}
            onClick={onPublish}
            disabled={disabled || hasErrors}
            title={hasErrors ? publishDisabledReason || "Complete all publishing requirements first" : undefined}
          >
            Publish
          </Button>
        )}
      </div>
    </div>
  );
}