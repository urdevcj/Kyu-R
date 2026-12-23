import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import Button from "@/components/ui/Button";
import DraftSaveIndicator from "@/components/editor/DraftSaveIndicator";
import QuizStatusBadge from "@/components/quiz/QuizStatusBadge";

const PREVIEW_ICON = <KyuIcon name="eye" className="h-4 w-4" />;

const PUBLISH_ICON = <KyuIcon name="upload" className="h-4 w-4" />;

const UNPUBLISH_ICON = <KyuIcon name="unpublish" className="h-4 w-4" />;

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