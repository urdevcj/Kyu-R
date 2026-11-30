import { cn } from "@/utils/cn";
import QuizGrid from "@/components/quiz/QuizGrid";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/utils/constants";
import { useRouter } from "next/router";

const BROWSE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9z"
      clipRule="evenodd"
    />
  </svg>
);

export default function SavedQuizList({
  quizzes,
  loading = false,
  error = false,
  onRetry,
  className,
}) {
  const router = useRouter();

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {error ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] px-5 py-10 text-center sm:px-8"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
          </span>
          <div className="space-y-1">
            <h3 className="font-semibold text-[var(--md-sys-color-on-surface)]">Saved quizzes couldn’t load</h3>
            <p className="max-w-md text-sm text-[var(--md-sys-color-on-surface-variant)]">Your saved collection is unavailable right now. Check your connection and try again.</p>
          </div>
          {onRetry ? (
            <Button type="button" variant="primary" size="sm" onClick={onRetry}>
              Try again
            </Button>
          ) : null}
        </div>
      ) : (
      <QuizGrid
        quizzes={quizzes}
        loading={loading}
        emptyVariant="saved"
        showSave
        columns={2}
        emptyAction={
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={BROWSE_ICON}
            onClick={() => router.push(ROUTES.LIBRARY)}
          >
            Browse library
          </Button>
        }
      />
      )}
    </div>
  );
}