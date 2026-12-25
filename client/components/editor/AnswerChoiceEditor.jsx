import { useMemo } from "react";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import ValidationFeedback from "@/components/question/ValidationFeedback";
import { QUIZ_CONSTRAINTS } from "@/utils/constants";

const LABELS = ["A", "B", "C", "D"];

const LABEL_COLORS = {
  A: "bg-answer-a/15 text-answer-a dark:bg-answer-a/10",
  B: "bg-answer-b/15 text-answer-b dark:bg-answer-b/10",
  C: "bg-answer-c/15 text-answer-c dark:bg-answer-c/10",
  D: "bg-answer-d/15 text-answer-d dark:bg-answer-d/10",
};

const CORRECT_ICON = <KyuIcon name="checkCircle" className="h-4 w-4" />;

const ADD_ICON = <KyuIcon name="add" className="h-4 w-4" />;

const DELETE_ICON = <KyuIcon name="trash" className="h-4 w-4" />;

function buildEmptyChoice() {
  const id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `choice-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return { id, text: "", isCorrect: false };
}

export default function AnswerChoiceEditor({
  choices = [],
  onChange = () => {},
  disabled = false,
  errors = {},
}) {
  const minChoices = QUIZ_CONSTRAINTS.MIN_ANSWER_CHOICES;
  const maxChoices = QUIZ_CONSTRAINTS.MAX_ANSWER_CHOICES;
  const canAdd = choices.length < maxChoices;
  const canRemove = choices.length > minChoices;
  const correctCount = choices.filter((choice) => choice?.isCorrect).length;

  const duplicateIndices = useMemo(() => {
    const normalized = choices.map((choice) => (choice?.text ?? "").trim().toLocaleLowerCase());
    return new Set(normalized.flatMap((value, index) =>
      value && normalized.indexOf(value) !== index ? [index, normalized.indexOf(value)] : []
    ));
  }, [choices]);

  function handleTextChange(index, value) {
    onChange(choices.map((choice, i) =>
      i === index ? { ...choice, text: value } : choice
    ));
  }

  function handleCorrectToggle(index) {
    onChange(choices.map((choice, i) => ({ ...choice, isCorrect: i === index })));
  }

  function handleAdd() {
    if (!canAdd || disabled) return;
    onChange([...choices, buildEmptyChoice()]);
  }

  function handleRemove(index) {
    if (!canRemove || disabled) return;
    const updated = choices.filter((_, i) => i !== index);
    const removedCorrectChoice = choices[index]?.isCorrect;
    onChange(removedCorrectChoice
      ? updated.map((choice) => ({ ...choice, isCorrect: false }))
      : updated
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-50">Answer choices</p>
          <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
            Add {minChoices}–{maxChoices} options, then mark one correct answer.
          </p>
        </div>
        <span className={cn(
          "rounded-full border border-neutral-200/80 bg-neutral-50 px-2.5 py-1 text-xs font-semibold tabular-nums dark:border-neutral-700 dark:bg-neutral-800/80",
          choices.length >= minChoices && choices.length <= maxChoices
            ? "bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            : "bg-error/10 text-error"
        )}>
          {choices.length}/{maxChoices} choices
        </span>
      </div>

      <div role="group" aria-label="Answer choices" className="kyu-answer-choice-list flex min-w-0 flex-col gap-2.5">
        {choices.map((choice, index) => {
          const label = LABELS[index] ?? `Choice ${index + 1}`;
          const labelColor = LABEL_COLORS[label] ?? LABEL_COLORS.A;
          const isDuplicate = duplicateIndices.has(index);
          const isMissing = Boolean(errors.choices) && !(choice?.text ?? "").trim();
          const inputError = isDuplicate
            ? "Each answer choice must be unique."
            : isMissing
              ? "Enter an answer choice."
              : undefined;

          return (
            <div
              key={choice.id}
              className={cn(
                "kyu-answer-choice-row flex min-w-0 items-start gap-2 rounded-2xl border p-2.5 shadow-sm transition-[border-color,background-color,box-shadow,transform] duration-200 sm:items-center",
                choice.isCorrect
                  ? "border-correct/50 bg-correct/5 dark:border-correct/40 dark:bg-correct/5"
                  : inputError
                    ? "border-error/40 bg-error/[0.03] dark:border-error/30"
                    : "border-[var(--kyu-border)] bg-[var(--kyu-card)] shadow-[var(--shadow-card)] hover:border-[var(--kyu-purple)]/50 hover:bg-[var(--color-bg-muted)]"
              )}
            >
              <span
                className={cn(
                  "mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold sm:mt-0",
                  labelColor
                )}
                aria-hidden="true"
              >
                {label}
              </span>

              <div className="min-w-0 flex-1">
                <Input
                  id={`choice-${choice.id}`}
                  type="text"
                  value={choice.text ?? ""}
                  onChange={(event) => handleTextChange(index, event.target.value)}
                  placeholder={`Enter choice ${label}`}
                  maxLength={QUIZ_CONSTRAINTS.ANSWER_CHOICE_MAX}
                  disabled={disabled}
                  aria-label={`Choice ${label} text`}
                  error={inputError}
                  fullWidth
                  size="md"
                />
              </div>

              <div className="flex shrink-0 items-center gap-1 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => handleCorrectToggle(index)}
                  disabled={disabled}
                  aria-label={choice.isCorrect ? `Choice ${label} is the correct answer` : `Mark choice ${label} as correct`}
                  aria-pressed={Boolean(choice.isCorrect)}
                  title={choice.isCorrect ? "Correct answer" : "Mark as correct"}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
                    "min-h-11 min-w-11 gap-1.5 px-2.5 sm:px-3",
                    choice.isCorrect
                      ? "border-[var(--kyu-success)] bg-[var(--kyu-success)] text-[#fff]"
                      : "border-[var(--kyu-border)] bg-[var(--kyu-card)] text-[var(--kyu-muted)] hover:border-[var(--kyu-success)] hover:text-[var(--kyu-success)]",
                    disabled && "cursor-not-allowed opacity-50"
                  )}
                >
                  {CORRECT_ICON}
                  <span className="hidden text-[0.6875rem] font-semibold sm:inline">
                    {choice.isCorrect ? "Correct" : "Mark correct"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  disabled={disabled || !canRemove}
                  aria-label={`Remove choice ${label}`}
                  title={canRemove ? `Remove choice ${label}` : `At least ${minChoices} choices are required`}
                  className={cn(
                    "flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2 text-neutral-400 transition-colors",
                    "hover:bg-[var(--color-brand-light)] hover:text-[var(--color-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2 dark:hover:bg-[var(--color-brand-light)] dark:hover:text-[var(--color-brand)]",
                    "dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
                    (disabled || !canRemove) && "cursor-not-allowed opacity-30"
                  )}
                >
                  {DELETE_ICON}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        {canAdd ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={ADD_ICON}
            onClick={handleAdd}
            disabled={disabled}
            className="self-start"
          >
            Add choice
          </Button>
        ) : (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Maximum of {maxChoices} choices reached.
          </p>
        )}
        <span className={cn(
          "inline-flex items-center gap-1.5 text-xs font-medium",
          correctCount === 1 ? "text-correct" : "text-neutral-500 dark:text-neutral-400"
        )}>
          {correctCount === 1 ? CORRECT_ICON : null}
          {correctCount === 1 ? "1 correct answer selected" : "Select one correct answer"}
        </span>
      </div>

      {errors.choices && (
        <ValidationFeedback messages={[errors.choices]} variant="error" />
      )}
      {errors.correct && (
        <ValidationFeedback messages={[errors.correct]} variant="error" />
      )}
    </div>
  );
}
