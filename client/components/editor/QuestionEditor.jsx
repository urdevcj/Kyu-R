import { DIFFICULTY_OPTIONS } from "@/utils/constants";
import Textarea from "@/components/ui/Textarea";
import Selection from "@/components/ui/Selection";
import Divider from "@/components/ui/Divider";
import AnswerChoiceEditor from "@/components/editor/AnswerChoiceEditor";
import ValidationFeedback from "@/components/question/ValidationFeedback";

const QUIZ_DEFAULT_VALUE = "__quiz_default__";

export default function QuestionEditor({
  question = { text: "", difficulty: "", answerChoices: [], explanation: "" },
  errors = {},
  warnings = [],
  onChange = () => {},
  disabled = false,
}) {
  const difficultyOptions = [
    { value: QUIZ_DEFAULT_VALUE, label: "Use quiz default" },
    ...DIFFICULTY_OPTIONS,
  ];
  const errorMessages = Array.isArray(errors)
    ? errors
    : Object.entries(errors ?? {})
      .filter(([key, message]) => !["choices", "correct"].includes(key) && typeof message === "string" && message.length > 0)
      .map(([, message]) => message);

  function handleField(key, value) {
    onChange({ ...question, [key]: value });
  }

  function handleChoicesChange(updatedChoices) {
    onChange({ ...question, answerChoices: updatedChoices });
  }

  return (
    <div className="flex min-w-0 flex-col gap-5 sm:gap-6">
      {errorMessages.length > 0 && (
        <ValidationFeedback messages={errorMessages} variant="error" />
      )}

      <section aria-labelledby="question-prompt-heading" className="min-w-0 space-y-3">
        <div>
          <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-fuchsia-700 dark:text-fuchsia-300">01 · QUESTION CONTENT</p>
          <h3 id="question-prompt-heading" className="mt-1 text-sm font-semibold text-neutral-900 dark:text-neutral-50">Write the question</h3>
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">Keep the prompt clear and focused on one thing you want learners to answer.</p>
        </div>
        <Textarea
          id="question-text"
          label="Question prompt"
          value={question.text ?? ""}
          onChange={(e) => handleField("text", e.target.value)}
          error={errors?.text}
          hint="English or Filipino. Keep it within 300 characters."
          maxLength={300}
          showCount
          rows={4}
          disabled={disabled}
          fullWidth
          className="min-h-[7.5rem] sm:min-h-[8.75rem]"
        />
      </section>

      <section aria-labelledby="question-settings-heading" className="min-w-0 rounded-2xl border border-neutral-200/80 bg-gradient-to-br from-neutral-50 to-white p-4 shadow-sm dark:border-neutral-800 dark:from-neutral-900 dark:to-neutral-950 sm:p-5">
        <div className="mb-3">
          <h3 id="question-settings-heading" className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Question settings</h3>
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">Choose a difficulty for this question, or inherit the quiz-wide setting.</p>
        </div>
        <div className="max-w-md">
          <Selection
            id="question-difficulty"
            label="Difficulty"
            value={question.difficulty || QUIZ_DEFAULT_VALUE}
            onChange={(value) => handleField("difficulty", value === QUIZ_DEFAULT_VALUE ? "" : value)}
            error={errors?.difficulty}
            options={difficultyOptions}
            placeholder="Use quiz default"
            disabled={disabled}
            fullWidth
            searchable={false}
            clearable={false}
            hint="The quiz default is used when no question-specific difficulty is selected."
          />
        </div>
      </section>

      <Divider decorative />

      <section aria-labelledby="answer-choices-heading" className="min-w-0 space-y-3">
        <div>
          <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-brand">02 · ANSWER SETUP</p>
          <h3 id="answer-choices-heading" className="mt-1 text-sm font-semibold text-neutral-900 dark:text-neutral-50">Answer choices</h3>
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">Add the available answers and mark exactly one as correct. The correct answer is used when scoring responses.</p>
        </div>
        <AnswerChoiceEditor
          choices={question.answerChoices ?? []}
          onChange={handleChoicesChange}
          disabled={disabled}
          errors={errors}
        />
      </section>

      <Divider decorative />

      <section aria-labelledby="question-explanation-heading" className="min-w-0 space-y-3">
        <div>
          <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-brand">03 · LEARNING SUPPORT</p>
          <h3 id="question-explanation-heading" className="mt-1 text-sm font-semibold text-neutral-900 dark:text-neutral-50">Explain the answer</h3>
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">An explanation helps learners understand the reasoning after they answer.</p>
        </div>
        <Textarea
          id="question-explanation"
          label="Explanation"
          value={question.explanation ?? ""}
          onChange={(e) => handleField("explanation", e.target.value)}
          hint="Optional · Shown to players after they answer."
          maxLength={500}
          showCount
          rows={3}
          disabled={disabled}
          fullWidth
        />
      </section>

      {warnings?.length > 0 && (
        <ValidationFeedback messages={warnings} variant="warning" />
      )}
    </div>
  );
}
