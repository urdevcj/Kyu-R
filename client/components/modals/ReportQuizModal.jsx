import { useState } from "react";
import { reportQuiz } from "@/services/report.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";

const REPORT_REASONS = [
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "misleading", label: "Misleading or inaccurate" },
  { value: "offensive", label: "Offensive language" },
  { value: "spam", label: "Spam" },
  { value: "other", label: "Other" },
];

export default function ReportQuizModal() {
  const { modal, closeModal } = useModal();
  const { addToast } = useToast();

  const [selectedReason, setSelectedReason] = useState(null);
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (modal?.type !== "reportQuiz") return null;

  const { quizId, quizTitle } = modal.props ?? {};

  function handleClose() {
    setSelectedReason(null);
    setDetails("");
    setSubmitted(false);
    closeModal();
  }

  async function handleSubmit() {
    if (!selectedReason || loading) return;

    setLoading(true);
    try {
      await reportQuiz({
        quizId,
        reason: REPORT_REASONS.find((item) => item.value === selectedReason)?.label ?? selectedReason,
        details: details.trim() || null,
      });
      setSubmitted(true);
    } catch (err) {
      addToast({
        variant: "error",
        message: err.message ?? "Failed to submit report. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title="Report quiz"
      description={
        quizTitle
          ? `Report "${quizTitle}" for review by a moderator.`
          : "Report this quiz for review by a moderator."
      }
      size="sm"
    >
      {submitted ? (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-correct/10 text-correct">
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-6 w-6" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5z"
                clipRule="evenodd"
              />
            </svg>
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
              Report submitted
            </span>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Thank you. A moderator will review this quiz.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleClose}
          >
            Done
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Reason selection */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Reason
            </span>
            <div className="flex flex-col gap-1.5">
              {REPORT_REASONS.map((reason) => {
                const isSelected = selectedReason === reason.value;
                return (
                  <button
                    key={reason.value}
                    type="button"
                    onClick={() => setSelectedReason(reason.value)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1",
                      isSelected
                        ? "border-brand bg-brand/5 font-medium text-brand dark:border-brand/70 dark:bg-brand/10 dark:text-brand/90"
                        : "border-neutral-200 bg-white text-neutral-700 hover:border-brand/40 hover:bg-brand/5 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300"
                    )}
                  >
                    <span
                      className={cn(
                        "h-3 w-3 shrink-0 rounded-full border-2 transition-colors",
                        isSelected
                          ? "border-brand bg-brand"
                          : "border-neutral-300 dark:border-neutral-600"
                      )}
                      aria-hidden="true"
                    />
                    {reason.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional details */}
          <Textarea
            id="report-details"
            label="Additional details"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe the issue in more detail (optional)..."
            hint="Optional. Helps moderators review more accurately."
            maxLength={500}
            showCount
            rows={3}
            fullWidth
          />

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClose}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSubmit}
              loading={loading}
              disabled={loading || !selectedReason}
            >
              Submit report
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}