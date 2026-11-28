import { DIFFICULTY_OPTIONS } from "@/utils/constants";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Selection from "@/components/ui/Selection";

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
    <div className="flex flex-col gap-5">
      <Input
        id="quiz-title"
        label="Title"
        type="text"
        value={values.title ?? ""}
        onChange={(e) => handleChange("title", e.target.value)}
        error={errors?.title}
        hint="Keep it clear and specific — this is the first thing players see."
        maxLength={100}
        showCount
        disabled={disabled}
        fullWidth
      />

      <Textarea
        id="quiz-description"
        label="Description"
        value={values.description ?? ""}
        onChange={(e) => handleChange("description", e.target.value)}
        error={errors?.description}
        hint="Briefly describe what this quiz covers. Optional but recommended."
        maxLength={500}
        showCount
        rows={3}
        disabled={disabled}
        fullWidth
      />

      <Selection
        id="quiz-subject"
        label="Subject"
        value={values.subjectId ?? ""}
        onChange={(value) => handleChange("subjectId", String(value ?? ""))}
        placeholder="Select a subject"
        options={subjectOptions}
        error={errors?.subjectId}
        disabled={disabled || subjectOptions.length === 0}
        emptyMessage="No active subjects are available."
        fullWidth
      />

      <Selection
        id="quiz-languages"
        label="Languages"
        value={values.languageIds ?? []}
        onChange={(value) => handleChange("languageIds", value.map(Number))}
        options={languageOptions}
        multiple
        placeholder="Select quiz languages"
        hint="Select at least one language used in this quiz."
        error={errors?.languageIds}
        disabled={disabled || languageOptions.length === 0}
        emptyMessage="No active languages are available."
      />

      <Selection
        id="quiz-difficulty"
        label="Overall difficulty"
        value={values.difficulty ?? ""}
        onChange={(value) => handleChange("difficulty", value)}
        placeholder="Select a difficulty"
        options={difficultyOptions}
        error={errors?.difficulty}
        hint="Sets the default difficulty for new questions. You can override per question."
        disabled={disabled}
        searchable={false}
      />
    </div>
  );
}