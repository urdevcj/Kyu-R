import { useState } from "react";
import { resolveReport } from "@/services/report.service";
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
  dismissed: { label: "Dismissed", variant: "default" },
};

export default function ReportItem({ report, onResolved, className }) {
  const { addToast } = useToast();
  const { openModal, closeModal } = useModal();
  const [loading, setLoading] = useState(null);

  const {
    id,
    quiz,
    reporter,
    reason,
    details,
    status,
    createdAt,
  } = report;

  const statusConfig = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  const isPending = status === "pending";

  async function handleDismiss() {
    setLoading("dismiss");
    try {
      await resolveReport(id, "dismissed");
      onResolved(id, "dismissed");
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
          await resolveReport(id, "reviewed");
          closeModal();
          onResolved(id, "reviewed");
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
    setLoading("review");
    try {
      await resolveReport(id, "reviewed");
      onResolved(id, "reviewed");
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
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        !isPending && "opacity-70",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            {quiz?.title ?? "Unknown quiz"}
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
            <span className="text-xs text-neutral-400 dark:text-neutral-500">
              {formatRelativeTime(createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* Reporter */}
      <div className="flex items-center gap-2">
        <Avatar
          src={reporter?.avatarUrl}
          name={reporter?.displayName ?? "Unknown"}
          size="xs"
        />
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          Reported by{" "}
          <span className="font-medium text-neutral-700 dark:text-neutral-300">
            {reporter?.displayName ?? "Unknown"}
          </span>
        </span>
      </div>

      {/* Details */}
      {details && (
        <p className="rounded-lg bg-neutral-50 px-3 py-2.5 text-xs leading-relaxed text-neutral-600 dark:bg-neutral-800/50 dark:text-neutral-300">
          "{details}"
        </p>
      )}

      {/* Actions — only for pending reports */}
      {isPending && (
        <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
            loading={loading === "dismiss"}
            disabled={!!loading}
          >
            Dismiss
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleMarkReviewed}
            loading={loading === "review"}
            disabled={!!loading}
          >
            Mark reviewed
          </Button>

          <Button
            type="button"
            variant="destructive-ghost"
            size="sm"
            onClick={handleRemoveQuiz}
            loading={loading === "remove"}
            disabled={!!loading || !quiz?.id}
          >
            Remove quiz
          </Button>
        </div>
      )}
    </div>
  );
}