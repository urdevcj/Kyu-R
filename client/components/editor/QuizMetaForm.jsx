import { DIFFICULTY_OPTIONS } from "@/utils/constants";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Selection from "@/components/ui/Selection";

function FieldLabel({ children, required = false }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span>{children}</span>
      {required ? (
        <span className="text-xs font-medium text-[var(--color-brand)]">
          <span aria-hidden="true">*</span>
          <span className="sr-only"> (required)</span>
        </span>
      ) : (
        <span className="text-[0.6875rem] font-normal text-neutral-400 dark:text-neutral-500">
          Optional
        </span>
      )}
    </span>
  );
}

export default function QuizMetaForm({
  values = {},
  errors = {},
  subjects = [],
  languages = [],
  onChange = () => {},
  disabled = false,
}) {
  function handleChange(key, value) {
    onChange({ ...values, [key]: value });
  }

  const subjectOptions = (subjects ?? []).map((subject) => ({
    value: String(subject.id),
    label: subject.name,
  }));

  const selectedLanguageIds = new Set((values.languageIds ?? []).map(Number));
  const languageOptions = (languages ?? []).map((language) => ({
    value: Number(language.id),
    label: language.isActive === false ? `${language.name} (Inactive)` : language.name,
    disabled: language.isActive === false && !selectedLanguageIds.has(Number(language.id)),
  }));

  const difficultyOptions = DIFFICULTY_OPTIONS.filter((option) => option.value !== "");

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="space-y-1">
        <p className="text-xs leading-5 text-neutral-500 dark:text-neutral-400">
          Add the information learners will use to identify and understand your quiz.
        </p>
        <p className="text-[0.6875rem] text-neutral-400 dark:text-neutral-500">
          Fields marked <span className="font-semibold text-[var(--color-brand)]">*</span> are required.
        </p>
      </div>

      <div className="space-y-4">
        <Input
          id="quiz-title"
          label={<FieldLabel required>Quiz title</FieldLabel>}
          type="text"
          value={values.title ?? ""}
          onChange={(event) => handleChange("title", event.target.value)}
          error={errors?.title}
          hint="Use a clear, specific title. Learners will see this in the quiz library."
          maxLength={100}
          disabled={disabled}
          fullWidth
        />

        <Textarea
          id="quiz-description"
          label={<FieldLabel>Quiz description</FieldLabel>}
          value={values.description ?? ""}
          onChange={(event) => handleChange("description", event.target.value)}
          error={errors?.description}
          hint="Briefly explain what the quiz covers. You can leave this blank."
          maxLength={500}
          showCount
          rows={3}
          disabled={disabled}
          fullWidth
        />
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-muted)] p-4 dark:border-[var(--color-border)] dark:bg-[var(--color-bg-muted)] sm:p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">Classification</h3>
          <p className="mt-1 text-xs leading-5 text-neutral-500 dark:text-neutral-400">
            Help learners find your quiz and understand its level.
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Selection
            id="quiz-subject"
            label={<FieldLabel required>Subject</FieldLabel>}
            value={values.subjectId ?? ""}
            onChange={(value) => handleChange("subjectId", String(value ?? ""))}
            placeholder="Choose a subject"
            options={subjectOptions}
            error={errors?.subjectId}
            disabled={disabled || subjectOptions.length === 0}
            emptyMessage="No active subjects are available."
          />

          <Selection
            id="quiz-difficulty"
            label={<FieldLabel required>Overall difficulty</FieldLabel>}
            value={values.difficulty ?? ""}
            onChange={(value) => handleChange("difficulty", value)}
            placeholder="Choose a difficulty"
            options={difficultyOptions}
            error={errors?.difficulty}
            hint="This becomes the default difficulty for new questions. You can change it per question."
            disabled={disabled}
            searchable={false}
          />

          <Selection
            id="quiz-languages"
            label={<FieldLabel required>Languages</FieldLabel>}
            value={values.languageIds ?? []}
            onChange={(value) => handleChange("languageIds", value.map(Number))}
            options={languageOptions}
            multiple
            placeholder="Choose one or more languages"
            hint="Select every language used in the quiz. At least one is required."
            error={errors?.languageIds}
            disabled={disabled || languageOptions.length === 0}
            emptyMessage="No active languages are available."
          />
        </div>
      </div>
    </div>
  );
}
