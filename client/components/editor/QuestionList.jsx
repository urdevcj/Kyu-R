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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-10 w-10" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 5.25h.008v.008H12v-.008z" />
  </svg>
);

const DELETE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5z" clipRule="evenodd" />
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
  reorderDisabled = false,
  className,
}) {
  const items = Array.isArray(questions) ? questions : [];
  const isEmpty = items.length === 0;
  const issueCount = items.filter((question) => validationMap?.[question.id]?.errors?.length > 0).length;
  const draftCount = items.filter((question) => String(question.id).startsWith("draft-")).length;

  return (
    <section className={cn("flex min-w-0 flex-col gap-3", className)} aria-labelledby="question-list-heading">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="question-list-heading" className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Questions</h2>
            <span className="rounded-full bg-gradient-to-r from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 px-2.5 py-1 text-[0.6875rem] font-bold tabular-nums text-fuchsia-700 dark:text-fuchsia-300" aria-label={`${items.length} questions`}>
              {items.length}
            </span>
          </div>
          {!isEmpty && (
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
              {issueCount > 0 ? `${issueCount} ${issueCount === 1 ? "question needs" : "questions need"} attention` : "All questions pass validation"}
            </p>
          )}
        </div>
        <Button type="button" variant="primary" size="sm" leftIcon={ADD_ICON} onClick={onAdd} disabled={disabled} className="shrink-0">
          Add question
        </Button>
      </div>

      {isEmpty ? (
        <div className="rounded-2xl border border-dashed border-fuchsia-200/80 bg-gradient-to-br from-pink-50/60 via-white to-violet-50/60 px-3 py-6 dark:border-fuchsia-900/40 dark:from-pink-950/10 dark:via-neutral-950 dark:to-violet-950/10">
          <EmptyState icon={QUESTION_ICON} title="No questions yet" description="Add your first question to start building this quiz." size="sm" />
          <p className="mt-2 text-center text-[0.6875rem] text-neutral-400">Questions will appear here in the order learners see them.</p>
        </div>
      ) : (
        <>
          <ol className="flex min-w-0 flex-col gap-2" aria-label="Quiz questions in display order">
            {items.map((question, index) => {
              const isActive = index === activeIndex;
              const validation = validationMap?.[question.id];
              const errors = validation?.errors ?? [];
              const hasErrors = errors.length > 0;
              const hasWarnings = !hasErrors && (validation?.warnings?.length ?? 0) > 0;
              const isDraft = String(question.id).startsWith("draft-");
              const questionLabel = (question.text ?? "").trim() || "Untitled question";

              return (
                <li key={question.id} className="group flex min-w-0 items-start gap-1">
                  <QuestionReorderHandle index={index} total={items.length} onReorder={onReorder} disabled={disabled || reorderDisabled} />
                  <div className="flex min-w-0 flex-1 items-start gap-1.5">
                    <div className="min-w-0 flex-1">
                      <QuestionCard
                        question={question}
                        index={index}
                        variant={isActive ? "active" : hasErrors ? "incorrect" : "default"}
                        selected={isActive}
                        onClick={() => onSelect(index)}
                        className="p-3 sm:p-3.5"
                      />
                      <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 px-1 text-[0.6875rem]">
                        {isActive && <span className="font-semibold text-fuchsia-700 dark:text-fuchsia-300">Currently editing</span>}
                        {isDraft && <span className="font-medium text-warning">Unsaved draft</span>}
                        {hasErrors && <span className="font-medium text-error">{errors.length} {errors.length === 1 ? "issue" : "issues"} to fix</span>}
                        {hasWarnings && <span className="font-medium text-warning">{validation.warnings.length} {validation.warnings.length === 1 ? "warning" : "warnings"}</span>}
                        {!hasErrors && !hasWarnings && !isDraft && <span className="text-neutral-400 dark:text-neutral-500">Ready</span>}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      disabled={disabled}
                      aria-label={`Remove question ${index + 1}: ${questionLabel}`}
                      title="Remove question"
                      className={cn(
                        "mt-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors",
                        "hover:bg-error/10 hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500",
                        "dark:text-neutral-500 dark:hover:bg-error/10 dark:hover:text-error",
                        disabled && "cursor-not-allowed opacity-30"
                      )}
                    >
                      {DELETE_ICON}
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-[0.6875rem] text-neutral-400 dark:border-neutral-800 dark:text-neutral-500">
            <span>Use the arrows to change question order.</span>
            {draftCount > 0 && <span>{draftCount} unsaved {draftCount === 1 ? "draft" : "drafts"}</span>}
          </div>
        </>
      )}
    </section>
  );
}
