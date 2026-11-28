import { DIFFICULTY_OPTIONS } from "@/utils/constants";
import Textarea from "@/components/ui/Textarea";
import Selection from "@/components/ui/Selection";
import Divider from "@/components/ui/Divider";
import AnswerChoiceEditor from "@/components/editor/AnswerChoiceEditor";
import ValidationFeedback from "@/components/question/ValidationFeedback";

export default function QuestionEditor({
  question = { text: "", difficulty: "", answerChoices: [], explanation: "" },
  errors = {},
  warnings = [],
  onChange = () => {},
  disabled = false,
}) {
  const difficultyOptions = [
    { value: "", label: "Use quiz default" },
    ...DIFFICULTY_OPTIONS,
  ];

  function handleField(key, value) {
    onChange({ ...question, [key]: value });
  }

  function handleChoicesChange(updatedChoices) {
    onChange({ ...question, answerChoices: updatedChoices });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Hard errors shown at the top of the editor so they're immediately visible. */}
      {errors?.length > 0 && (
        <ValidationFeedback messages={errors} variant="error" />
      )}

      <Textarea
        id="question-text"
        label="Question"
        value={question.text ?? ""}
        onChange={(e) => handleField("text", e.target.value)}
        error={errors?.text}
        hint="Write in English or Filipino only."
        maxLength={300}
        showCount
        rows={3}
        disabled={disabled}
        fullWidth
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Selection
          id="question-difficulty"
          label="Difficulty"
          value={question.difficulty ?? ""}
          onChange={(value) => handleField("difficulty", value ?? "")}
          error={errors?.difficulty}
          options={difficultyOptions.filter((option) => option.value !== "")}
          placeholder="Use quiz default"
          disabled={disabled}
          fullWidth
          searchable={false}
        />
      </div>

      <Divider decorative />

      <AnswerChoiceEditor
        choices={question.answerChoices ?? []}
        onChange={handleChoicesChange}
        disabled={disabled}
      />

      <Divider decorative />

      <Textarea
        id="question-explanation"
        label="Explanation"
        value={question.explanation ?? ""}
        onChange={(e) => handleField("explanation", e.target.value)}
        hint="Explain why the correct answer is right. Shown to players after they answer."
        maxLength={500}
        showCount
        rows={3}
        disabled={disabled}
        fullWidth
      />

      {/* Soft warnings shown below explanation so they don't interrupt the creation flow. */}
      {warnings?.length > 0 && (
        <ValidationFeedback messages={warnings} variant="warning" />
      )}
    </div>
  );
}