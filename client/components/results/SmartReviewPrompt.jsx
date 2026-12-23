import Link from "next/link";
import KyuIcon from "@/components/icons";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

export default function SmartReviewPrompt({
  sessionId,
  incorrectCount,
  className,
}) {
  if (!incorrectCount || incorrectCount === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-[color-mix(in_srgb,var(--md-sys-color-primary)_24%,var(--md-sys-color-outline-variant))] bg-[color-mix(in_srgb,var(--md-sys-color-primary)_5%,var(--md-sys-color-surface-container-low))] p-5 shadow-[0_0.375rem_1.375rem_color-mix(in_srgb,var(--md-sys-color-primary)_6%,transparent)]",
        "dark:shadow-none",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0 text-[var(--md-sys-color-primary)]">
          <KyuIcon name="lightbulb" className="h-8 w-8" />
        </span>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Review your mistakes
          </span>
          <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-300">
            You have{" "}
            <span className="font-semibold text-[var(--md-sys-color-primary)]">
              {incorrectCount}{" "}
              {incorrectCount === 1 ? "question" : "questions"}
            </span>{" "}
            to review. Smart Review shows the correct answer and explanation for
            each one.
          </p>
        </div>
      </div>

      <Link href={ROUTES.REVIEW(sessionId)}>
        <Button
          type="button"
          variant="primary"
          size="md"
          fullWidth
          leftIcon={<KyuIcon name="review" className="h-4 w-4" />}
        >
          Start Smart Review
        </Button>
      </Link>
    </div>
  );
}