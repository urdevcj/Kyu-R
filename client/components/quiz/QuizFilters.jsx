import { DIFFICULTY_OPTIONS, SORT_OPTIONS } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Selection from "@/components/ui/Selection";
import Button from "@/components/ui/Button";

const RESET_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219z"
      clipRule="evenodd"
    />
  </svg>
);

const DEFAULT_FILTERS = {
  subject: "",
  languageIds: [],
  difficulty: "",
  sort: "popular",
};

export default function QuizFilters({
  filters,
  subjects,
  languages = [],
  onChange,
  onFilter,
  onReset,
  loading = false,
  className,
}) {
  const subjectOptions = [
    { value: "", label: "All subjects" },
    ...(subjects ?? []).map((s) => ({ value: String(s.id), label: s.name })),
  ];

  const languageOptions = (languages ?? []).map((language) => ({ value: Number(language.id), label: language.name }));

  const difficultyOptions = [
    { value: "", label: "All difficulties" },
    ...DIFFICULTY_OPTIONS,
  ];

  const sortOptions = SORT_OPTIONS;

  const hasActiveFilters =
    (filters?.subject ?? DEFAULT_FILTERS.subject) !== DEFAULT_FILTERS.subject ||
    (filters?.languageIds ?? []).length > 0 ||
    (filters?.difficulty ?? DEFAULT_FILTERS.difficulty) !== DEFAULT_FILTERS.difficulty ||
    (filters?.sort ?? DEFAULT_FILTERS.sort) !== DEFAULT_FILTERS.sort;

  function handleChange(key, value) {
    if (typeof onFilter === "function") {
      onFilter(key, value);
      return;
    }

    if (typeof onChange === "function") {
      onChange({ ...filters, [key]: value });
    }
  }

  return (
    <div
      role="search"
      aria-label="Filter quizzes"
      className={cn("flex flex-wrap items-end gap-3", className)}
    >
      <Selection
        id="filter-subject"
        label="Subject"
        value={filters?.subject ?? ""}
        onChange={(value) => handleChange("subject", String(value ?? ""))}
        options={subjectOptions.filter((option) => option.value !== "")}
        placeholder="All subjects"
        disabled={loading}
        searchable
        className="w-full sm:w-48"
      />

      <Selection
        id="filter-languages"
        label="Languages"
        value={filters?.languageIds ?? []}
        onChange={(value) => handleChange("languageIds", value.map(Number))}
        options={languageOptions}
        multiple
        placeholder="All languages"
        disabled={loading || languageOptions.length === 0}
        searchable
        className="w-full sm:w-48"
      />

      <Selection
        id="filter-difficulty"
        label="Difficulty"
        value={filters?.difficulty ?? ""}
        onChange={(value) => handleChange("difficulty", value ?? "")}
        options={difficultyOptions.filter((option) => option.value !== "")}
        placeholder="All difficulties"
        disabled={loading}
        searchable={false}
        className="w-full sm:w-40"
      />

      <Selection
        id="filter-sort"
        label="Sort by"
        value={filters?.sort ?? DEFAULT_FILTERS.sort}
        onChange={(value) => handleChange("sort", value)}
        options={sortOptions}
        placeholder="Popular"
        disabled={loading}
        searchable={false}
        clearable={false}
        className="w-full sm:w-44"
      />

      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          leftIcon={RESET_ICON}
          onClick={onReset}
          disabled={loading}
          className="mb-0.5"
        >
          Reset
        </Button>
      )}
    </div>
  );
}