import { DIFFICULTY_OPTIONS } from "@/utils/constants";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";

export default function QuizMetaForm({
  values,
  errors,
  subjects,
  onChange,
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
        maxLength={300}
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