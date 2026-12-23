import { DIFFICULTY_OPTIONS, SORT_OPTIONS } from "@/utils/constants";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";
import Selection from "@/components/ui/Selection";
import Button from "@/components/ui/Button";

const RESET_ICON = <KyuIcon name="refresh" className="h-4 w-4" />;

const DEFAULT_SORT = "popular";

export default function QuizFilters({
  filters,
  subjects = [],
  languages = [],
  onChange,
  onFilter,
  onReset,
  loading = false,
  className,
}) {
  const subjectOptions = subjects.map((subject) => ({
    value: String(subject.id),
    label: subject.name,
  }));

  const languageOptions = languages.map((language) => ({
    value: Number(language.id),
    label: language.name,
  }));

  const difficultyOptions = DIFFICULTY_OPTIONS;
  const sortOptions = SORT_OPTIONS;

  const activeFilterCount = [
    Boolean(filters?.subject),
    (filters?.languageIds ?? []).length > 0,
    Boolean(filters?.difficulty),
    (filters?.sort ?? DEFAULT_SORT) !== DEFAULT_SORT,
  ].filter(Boolean).length;

  function handleChange(key, value) {
    if (typeof onFilter === "function") {
      onFilter(key, value);
      return;
    }
    onChange?.({ ...filters, [key]: value });
  }

  return (
    <div
      role="group"
      aria-label="Filter community quizzes"
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Selection
          id="filter-subject"
          label="Subject"
          value={filters?.subject ?? ""}
          onChange={(value) => handleChange("subject", String(value ?? ""))}
          options={subjectOptions}
          placeholder="All subjects"
          disabled={loading || subjectOptions.length === 0}
          searchable={subjectOptions.length > 7}
          clearable
          className="min-w-0"
        />

        <Selection
          id="filter-languages"
          label="Language"
          value={filters?.languageIds ?? []}
          onChange={(value) => handleChange("languageIds", value.map(Number))}
          options={languageOptions}
          multiple
          placeholder="All languages"
          disabled={loading || languageOptions.length === 0}
          searchable={languageOptions.length > 7}
          className="min-w-0"
        />

        <Selection
          id="filter-difficulty"
          label="Difficulty"
          value={filters?.difficulty ?? ""}
          onChange={(value) => handleChange("difficulty", value ?? "")}
          options={difficultyOptions}
          placeholder="All difficulties"
          disabled={loading}
          searchable={false}
          className="min-w-0"
        />

        <Selection
          id="filter-sort"
          label="Sort by"
          value={filters?.sort ?? DEFAULT_SORT}
          onChange={(value) => handleChange("sort", value)}
          options={sortOptions}
          placeholder="Most popular"
          disabled={loading}
          searchable={false}
          clearable={false}
          className="min-w-0"
        />
      </div>

      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-50/70 px-3 py-2 dark:bg-neutral-900/50">
        <p className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]" aria-live="polite">
          {activeFilterCount === 0
            ? "Showing all community quizzes"
            : `${activeFilterCount} ${activeFilterCount === 1 ? "filter" : "filters"} applied`}
        </p>

        {activeFilterCount > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={RESET_ICON}
            onClick={onReset}
            disabled={loading}
            className="min-h-9"
          >
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
