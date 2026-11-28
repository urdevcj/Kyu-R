import { cn } from "@/utils/cn";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const LABELS = ["A", "B", "C", "D"];

const LABEL_COLORS = {
  A: "bg-answer-a/15 text-answer-a dark:bg-answer-a/10",
  B: "bg-answer-b/15 text-answer-b dark:bg-answer-b/10",
  C: "bg-answer-c/15 text-answer-c dark:bg-answer-c/10",
  D: "bg-answer-d/15 text-answer-d dark:bg-answer-d/10",
};

const CORRECT_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5z"
      clipRule="evenodd"
    />
  </svg>
);

const ADD_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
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
}) {
  const canAdd = choices.length < LABELS.length;
  const canRemove = choices.length > 2;

  function handleTextChange(index, value) {
    const updated = choices.map((c, i) =>
      i === index ? { ...c, text: value } : c
    );
    onChange(updated);
  }

  function handleCorrectToggle(index) {
    // Only one correct answer is allowed — clear all others when selecting a new one.
    const updated = choices.map((c, i) => ({ ...c, isCorrect: i === index }));
    onChange(updated);
  }

  function handleAdd() {
    if (!canAdd) return;
    onChange([...choices, buildEmptyChoice()]);
  }

  function handleRemove(index) {
    if (!canRemove) return;
    const updated = choices.filter((_, i) => i !== index);

    // If the removed choice was correct, clear the correct state entirely
    // so the creator must explicitly re-select, avoiding a silent wrong answer.
    const hadCorrect = choices[index]?.isCorrect;
    if (hadCorrect) {
      onChange(updated.map((c) => ({ ...c, isCorrect: false })));
    } else {
      onChange(updated);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
          Answer choices
        </span>
        <span className="text-xs text-neutral-400 dark:text-neutral-500">
          Select one correct answer
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {choices.map((choice, index) => {
          const label = LABELS[index];
          const labelColor = LABEL_COLORS[label] ?? LABEL_COLORS.A;

          return (
            <div key={choice.id} className="flex items-center gap-2">
              {/* Color-coded label */}
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                  labelColor
                )}
                aria-hidden="true"
              >
                {label}
              </span>

              {/* Text input */}
              <div className="flex-1 min-w-0">
                <Input
                  id={`choice-${choice.id}`}
                  type="text"
                  value={choice.text}
                  onChange={(e) => handleTextChange(index, e.target.value)}
                  placeholder={`Choice ${label}`}
                  maxLength={200}
                  disabled={disabled}
                  aria-label={`Choice ${label} text`}
                  fullWidth
                />
              </div>

              {/* Mark correct toggle */}
              <button
                type="button"
                onClick={() => handleCorrectToggle(index)}
                disabled={disabled}
                aria-label={
                  choice.isCorrect
                    ? `Choice ${label} is correct — click to deselect`
                    : `Mark choice ${label} as correct`
                }
                aria-pressed={choice.isCorrect}
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1",
                  choice.isCorrect
                    ? "border-correct bg-correct/10 text-correct"
                    : "border-neutral-200 bg-white text-neutral-300 hover:border-correct/50 hover:text-correct/60 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-600",
                  disabled && "cursor-not-allowed opacity-50"
                )}
              >
                {CORRECT_ICON}
              </button>

              {/* Remove choice */}
              <button
                type="button"
                onClick={() => handleRemove(index)}
                disabled={disabled || !canRemove}
                aria-label={`Remove choice ${label}`}
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                  "text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1",
                  "dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200",
                  (disabled || !canRemove) && "cursor-not-allowed opacity-30"
                )}
              >
                {DELETE_ICON}
              </button>
            </div>
          );
        })}
      </div>

      {canAdd && (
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
      )}
    </div>
  );
}