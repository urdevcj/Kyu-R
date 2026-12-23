import { useState } from "react";
import KyuIcon from "@/components/icons";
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
  pending: { label: "Pending", variant: "warning", icon: "clock" },
  reviewed: { label: "Reviewed", variant: "success", icon: "checkCircle" },
  actioned: { label: "Actioned", variant: "success", icon: "verified" },
  dismissed: { label: "Dismissed", variant: "default", icon: "close" },
};

function ChevronIcon({ expanded }) {
  return <KyuIcon name="chevronDown" className={expanded ? "is-expanded" : ""} />;
}

export default function ReportItem({ report, onResolved, onDismiss, onMarkReviewed, className }) {
  const { addToast } = useToast();
  const { openModal, closeModal } = useModal();
  const [loading, setLoading] = useState(null);
  const [expanded, setExpanded] = useState(false);

  const { id, quiz, announcement, comment, targetType, reporter, reason, status, createdAt } = report;
  const statusConfig = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const isPending = status === "pending";
  const title = quiz?.title ?? announcement?.title ?? (targetType === "comment" ? "Announcement comment" : "Unknown quiz");
  const reporterName = reporter?.displayName ?? "Unknown";
  const reasonLabel = REASON_LABELS[reason] ?? reason ?? "Unspecified reason";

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
    <article className={cn("kyu-report-case", expanded && "is-expanded", className)}>
      <button
        type="button"
        className="kyu-report-case-trigger"
        aria-expanded={expanded}
        aria-controls={`report-details-${id}`}
        onClick={() => setExpanded((value) => !value)}
      >
        <span className="kyu-report-case-marker" aria-hidden="true"><span /></span>
        <span className="kyu-report-case-main">
          <span className="kyu-report-case-title">{title}</span>
          <span className="kyu-report-case-meta">
            <span className="kyu-report-case-reason">{reasonLabel}</span>
            <span className="kyu-report-case-separator" />
            <span>{reporterName}</span>
            <span className="kyu-report-case-separator" />
            <span>{formatRelativeTime(createdAt)}</span>
          </span>
        </span>
        <span className="kyu-report-case-side">
          <Badge variant={statusConfig.variant} style="subtle" size="sm"><span className="inline-flex items-center gap-1.5"><KyuIcon name={statusConfig.icon} className="size-3.5" />{statusConfig.label}</span></Badge>
          <span className="kyu-report-case-chevron"><ChevronIcon expanded={expanded} /></span>
        </span>
      </button>

      <div id={`report-details-${id}`} className="kyu-report-case-details" hidden={!expanded}>
        <div className="kyu-report-detail-grid">
          <div className="kyu-report-detail-block">
            <span className="kyu-report-detail-label">REPORTED CONTENT</span>
            <p className="kyu-report-detail-value">{title}</p>
            <span className="kyu-report-detail-caption">{targetType === "comment" ? "Announcement comment" : targetType === "announcement" ? "Announcement" : "Quiz"}</span>
          </div>
          <div className="kyu-report-detail-block">
            <span className="kyu-report-detail-label">REPORT REASON</span>
            <p className="kyu-report-detail-value">{reasonLabel}</p>
          </div>
          <div className="kyu-report-detail-block kyu-report-detail-reporter">
            <span className="kyu-report-detail-label">SUBMITTED BY</span>
            <div className="kyu-report-reporter">
              <Avatar src={reporter?.avatarUrl} googlePhotoUrl={reporter?.googlePhotoUrl} name={reporterName} size="xs" />
              <span>{reporterName}</span>
            </div>
          </div>
        </div>

        {targetType === "comment" && comment?.body && (
          <div className="kyu-report-comment">
            <span className="kyu-report-detail-label">REPORTED COMMENT</span>
            <p>{comment.body}</p>
          </div>
        )}

        {isPending && (
          <div className="kyu-report-actions">
            <span className="kyu-report-actions-note">CASE ACTIONS</span>
            <div className="kyu-report-actions-buttons">
              <Button type="button" variant="ghost" size="md" onClick={handleDismiss} loading={loading === "dismiss"} disabled={!!loading} leftIcon={<KyuIcon name="close" className="size-4" />}>Dismiss</Button>
              <Button type="button" variant="secondary" size="md" onClick={handleMarkReviewed} loading={loading === "review"} disabled={!!loading} leftIcon={<KyuIcon name="checkCircle" className="size-4" />}>Mark reviewed</Button>
              {quiz?.id && <Button type="button" variant="destructive-ghost" size="md" onClick={handleRemoveQuiz} loading={loading === "remove"} disabled={!!loading} leftIcon={<KyuIcon name="trash" className="size-4" />}>Remove quiz</Button>}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
