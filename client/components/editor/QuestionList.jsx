import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import QuestionCard from "@/components/question/QuestionCard";
import QuestionReorderHandle from "@/components/editor/QuestionReorderHandle";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

const ADD_ICON = <KyuIcon name="add" className="h-4 w-4" />;

const QUESTION_ICON = <KyuIcon name="quiz" className="h-10 w-10" />;

const DELETE_ICON = <KyuIcon name="trash" className="h-4 w-4" />;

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
            <span className="rounded-full bg-[var(--color-brand-light)] px-2.5 py-1 text-[0.6875rem] font-bold tabular-nums text-[var(--color-brand)]" aria-label={`${items.length} questions`}>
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
        <div className="rounded-2xl border border-dashed border-[var(--color-brand)]/30 bg-[var(--color-bg-subtle)] px-3 py-6 dark:border-[var(--color-brand)]/30 dark:bg-[var(--color-bg-subtle)]">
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
                        {isActive && <span className="font-semibold text-[var(--color-brand)]">Currently editing</span>}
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
                        "hover:bg-error/10 hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]",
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
