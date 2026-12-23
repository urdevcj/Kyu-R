import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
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
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
    <path d="M10 11V2.75M6.9 5.85 10 2.75l3.1 3.1" />
    <path d="M4.25 9.75v5A1.75 1.75 0 0 0 6 16.5h8a1.75 1.75 0 0 0 1.75-1.75v-5M7 12.25h6" />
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
        "flex flex-wrap items-center justify-between gap-3 px-3 py-3 sm:px-5",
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