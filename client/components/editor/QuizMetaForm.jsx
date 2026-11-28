import { DIFFICULTY_OPTIONS } from "@/utils/constants";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";

export default function QuizMetaForm({
  values = {},
  errors = {},
  subjects = [],
  languages = [],
  onChange = () => {},
  disabled = false,
}) {
  const subjectOptions = [
    { value: "", label: "Select a subject" },
    ...(subjects ?? []).map((s) => ({
      value: String(s.id),
      label: s.name,
    })),
  ];

  const difficultyOptions = [
    { value: "", label: "Select a difficulty" },
    ...DIFFICULTY_OPTIONS,
  ];

  function handleChange(key, value) {
    onChange({ ...values, [key]: value });
  }

  function toggleLanguage(languageId) {
    const selected = new Set((values.languageIds ?? []).map(Number));
    if (selected.has(Number(languageId))) selected.delete(Number(languageId));
    else selected.add(Number(languageId));
    handleChange("languageIds", [...selected]);
  }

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

      <Select
        id="quiz-subject"
        label="Subject"
        value={values.subjectId ?? ""}
        onChange={(e) => handleChange("subjectId", e.target.value)}
        error={errors?.subjectId}
        options={subjectOptions}
        disabled={disabled || subjects?.length === 0}
        fullWidth
      />

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">Languages</span>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">Select at least one language used in this quiz.</p>
        {languages.length === 0 ? (
          <p className="text-xs text-neutral-500">No active languages are available.</p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {languages.map((language) => (
              <label key={language.id} className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={(values.languageIds ?? []).map(Number).includes(Number(language.id))}
                  onChange={() => toggleLanguage(language.id)}
                  disabled={disabled}
                  className="h-4 w-4 rounded border-neutral-300 text-brand focus:ring-brand"
                />
                {language.name}
              </label>
            ))}
          </div>
        )}
        {errors?.languageIds && <p className="text-xs text-error">{errors.languageIds}</p>}
      </div>

      <Select
        id="quiz-difficulty"
        label="Overall difficulty"
        value={values.difficulty ?? ""}
        onChange={(e) => handleChange("difficulty", e.target.value)}
        error={errors?.difficulty}
        hint="Sets the default difficulty for new questions. You can override per question."
        options={difficultyOptions}
        disabled={disabled}
        fullWidth
      />
    </div>
  );
}