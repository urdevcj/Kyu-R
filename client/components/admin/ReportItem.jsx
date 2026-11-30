import { useState } from "react";
import { deleteQuiz } from "@/services/quiz.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

const REASON_LABELS = {
  inappropriate: "Inappropriate content",
  misleading: "Misleading or inaccurate",
  spam: "Spam",
  offensive: "Offensive language",
  other: "Other",
};

const STATUS_CONFIG = {
  pending: { label: "Pending", variant: "warning" },
  reviewed: { label: "Reviewed", variant: "success" },
  actioned: { label: "Actioned", variant: "success" },
  dismissed: { label: "Dismissed", variant: "default" },
};

export default function ReportItem({ report, onResolved, onDismiss, onMarkReviewed, className }) {
  const { addToast } = useToast();
  const { openModal, closeModal } = useModal();
  const [loading, setLoading] = useState(null);

  const {
    id,
    quiz,
    announcement,
    comment,
    targetType,
    reporter,
    reason,
    status,
    createdAt,
  } = report;

  const statusConfig = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const isPending = status === "pending";

  async function handleDismiss() {
    if (!onDismiss || loading) return;
    setLoading("dismiss");
    try {
      const succeeded = await onDismiss(id);
      if (!succeeded) throw new Error("Could not dismiss report.");
      addToast({ variant: "info", message: "Report dismissed." });
    } catch (err) {
      addToast({ variant: "error", message: err.message ?? "Failed to dismiss report." });
    } finally {
      setLoading(null);
    }
  }

  function handleRemoveQuiz() {
    openModal("confirm", {
      title: "Remove quiz and resolve report",
      description: `This will permanently delete "${quiz?.title ?? "this quiz"}" and mark the report as resolved. This cannot be undone.`,
      confirmLabel: "Remove quiz",
      confirmVariant: "destructive",
      onConfirm: async () => {
        setLoading("remove");
        try {
          await deleteQuiz(quiz.id);
          closeModal();
          const resolved = await onResolved?.(id, "reviewed");
          if (!resolved) throw new Error("Quiz was removed, but the report could not be updated.");
          addToast({ variant: "success", message: "Quiz removed and report resolved." });
        } catch (err) {
          closeModal();
          addToast({ variant: "error", message: err.message ?? "Failed to remove quiz." });
        } finally {
          setLoading(null);
        }
      },
    });
  }

  async function handleMarkReviewed() {
    if (!onMarkReviewed || loading) return;
    setLoading("review");
    try {
      const succeeded = await onMarkReviewed(id);
      if (!succeeded) throw new Error("Could not update report.");
      addToast({ variant: "success", message: "Report marked as reviewed." });
    } catch (err) {
      addToast({ variant: "error", message: err.message ?? "Failed to update report." });
    } finally {
      setLoading(null);
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="break-words text-sm font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]">
            {quiz?.title ?? announcement?.title ?? (targetType === "comment" ? "Announcement comment" : "Unknown quiz")}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant={statusConfig.variant}
              style="subtle"
              size="sm"
            >
              {statusConfig.label}
            </Badge>
            <Badge variant="default" style="subtle" size="sm">
              {REASON_LABELS[reason] ?? reason}
            </Badge>
            <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {formatRelativeTime(createdAt)}
            </span>
          </div>
        </div>
      </div>

      {targetType === "comment" && comment?.body && (
        <div className="rounded-lg bg-[var(--md-sys-color-surface-container-low)] p-3">
          <p className="mb-1 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">Reported comment</p>
          <p className="whitespace-pre-wrap break-words text-sm text-[var(--md-sys-color-on-surface)]">{comment.body}</p>
        </div>
      )}

      {targetType === "comment" && comment?.body && (
        <div className="rounded-lg bg-[var(--md-sys-color-surface-container-low)] p-3">
          <p className="mb-1 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">Reported comment</p>
          <p className="whitespace-pre-wrap break-words text-sm text-[var(--md-sys-color-on-surface)]">{comment.body}</p>
        </div>
      )}

      {/* Reporter */}
      <div className="flex items-center gap-2">
        <Avatar
          src={reporter?.avatarUrl}
          gravatarUrl={reporter?.gravatarUrl}
          googlePhotoUrl={reporter?.googlePhotoUrl}
          name={reporter?.displayName ?? "Unknown"}
          size="xs"
        />
        <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Reported by{" "}
          <span className="font-semibold text-[var(--md-sys-color-on-surface)]">
            {reporter?.displayName ?? "Unknown"}
          </span>
        </span>
      </div>

      {/* Actions — only for pending reports */}
      {isPending && (
        <div className="flex flex-col gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-3 sm:flex-row sm:flex-wrap">
          <Button
            type="button"
            variant="ghost"
            size="md"
            className="w-full sm:w-fit"
            onClick={handleDismiss}
            loading={loading === "dismiss"}
            disabled={!!loading}
          >
            Dismiss
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="md"
            className="w-full sm:w-fit"
            onClick={handleMarkReviewed}
            loading={loading === "review"}
            disabled={!!loading}
          >
            Mark reviewed
          </Button>

          {quiz?.id && (
            <Button
              type="button"
              variant="destructive-ghost"
              size="md"
              className="w-full sm:w-fit"
              onClick={handleRemoveQuiz}
              loading={loading === "remove"}
              disabled={!!loading}
            >
              Remove quiz
            </Button>
          )}
        </div>
      )}
    </div>
  );
}