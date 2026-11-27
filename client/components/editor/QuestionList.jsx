import { cn } from "@/utils/cn";
import QuestionCard from "@/components/question/QuestionCard";
import QuestionReorderHandle from "@/components/editor/QuestionReorderHandle";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

const ADD_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
  </svg>
);

const QUESTION_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 5.25h.008v.008H12v-.008z"
    />
  </svg>
);

const DELETE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5z"
      clipRule="evenodd"
    />
  </svg>
);

export default function QuestionList({
  questions,
  activeIndex,
  validationMap,
  onSelect,
  onAdd,
  onRemove,
  onReorder,
  disabled = false,
  className,
}) {
  const isEmpty = !questions || questions.length === 0;

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Questions
          {questions?.length > 0 && (
            <span className="ml-1.5 text-xs font-normal text-neutral-400 dark:text-neutral-500">
              ({questions.length})
            </span>
          )}
        </span>

        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={ADD_ICON}
          onClick={onAdd}
          disabled={disabled}
        >
          Add
        </Button>
      </div>

      {isEmpty ? (
        <EmptyState
          icon={QUESTION_ICON}
          title="No questions yet"
          description="Add your first question to get started."
          size="sm"
        />
      ) : (
        <ol className="flex flex-col gap-2">
          {questions.map((question, index) => {
            const isActive = index === activeIndex;
            const validation = validationMap?.[question.id];
            const hasErrors = validation?.errors?.length > 0;
            const hasWarnings =
              !hasErrors && validation?.warnings?.length > 0;

            return (
              <li key={question.id} className="flex items-start gap-2">
                <QuestionReorderHandle
                  index={index}
                  total={questions.length}
                  onReorder={onReorder}
                  disabled={disabled}
                />

                <div className="flex-1 min-w-0">
                  <QuestionCard
                    question={question}
                    index={index}
                    variant={
                      isActive
                        ? "active"
                        : hasErrors
                        ? "incorrect"
                        : "default"
                    }
                    onClick={() => onSelect(index)}
                    actions={
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemove(index);
                        }}
                        disabled={disabled}
                        aria-label={`Remove question ${index + 1}`}
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                          "text-neutral-400 hover:bg-error/10 hover:text-error",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                          "dark:text-neutral-500 dark:hover:bg-error/10 dark:hover:text-error",
                          disabled && "cursor-not-allowed opacity-30"
                        )}
                      >
                        {DELETE_ICON}
                      </button>
                    }
                  />
                </div>

                {/* Validation indicator dot */}
                {(hasErrors || hasWarnings) && (
                  <span
                    aria-label={
                      hasErrors ? "This question has errors" : "This question has warnings"
                    }
                    className={cn(
                      "mt-3 h-2 w-2 shrink-0 rounded-full",
                      hasErrors ? "bg-error" : "bg-warning"
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}