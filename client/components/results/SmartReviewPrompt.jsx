import Link from "next/link";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

const REVIEW_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm.75-11.25a.75.75 0 0 0-1.5 0v4.59L7.3 9.24a.75.75 0 0 0-1.1 1.02l3 3.25a.75.75 0 0 0 1.1 0l3-3.25a.75.75 0 1 0-1.1-1.02l-1.95 2.1V6.75z"
      clipRule="evenodd"
    />
  </svg>
);

const LIGHTBULB_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-8 w-8"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18"
    />
  </svg>
);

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
          {LIGHTBULB_ICON}
        </span>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Review your mistakes
          </span>
          <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-300">
            You got{" "}
            <span className="font-semibold text-error">
              {incorrectCount}{" "}
              {incorrectCount === 1 ? "question" : "questions"}
            </span>{" "}
            wrong. Smart Review will walk you through each one with the
            correct answer and explanation.
          </p>
        </div>
      </div>

      <Link href={ROUTES.REVIEW(sessionId)}>
        <Button
          type="button"
          variant="primary"
          size="md"
          fullWidth
          leftIcon={REVIEW_ICON}
        >
          Start Smart Review
        </Button>
      </Link>
    </div>
  );
}