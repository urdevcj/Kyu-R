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
  className,
}) {
  const router = useRouter();

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
        Saved quizzes
      </span>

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
    </div>
  );
}