import { useEffect, useRef, useState } from "react";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";

const SEARCH_ICON = <KyuIcon name="search" className="h-[18px] w-[18px]" />;
const CLEAR_ICON = <KyuIcon name="close" className="h-4 w-4" />;

export default function QuizSearchBar({
  value,
  onChange,
  onClear,
  placeholder = "Search quizzes, topics, or creators",
  debounceMs = 300,
  disabled = false,
  className,
}) {
  const [localValue, setLocalValue] = useState(value ?? "");
  const debounceTimer = useRef(null);

  useEffect(() => { setLocalValue(value ?? ""); }, [value]);
  useEffect(() => () => clearTimeout(debounceTimer.current), []);

  function handleChange(event) {
    const nextValue = event.target.value;
    setLocalValue(nextValue);
    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => onChange?.(nextValue), debounceMs);
  }

  function handleClear() {
    clearTimeout(debounceTimer.current);
    setLocalValue("");
    if (typeof onClear === "function") onClear();
    else onChange?.("");
  }

  return (
    <div role="search" className={cn("flex min-w-0 flex-col", className)}>
      <label htmlFor="quiz-library-search" className="mb-2 block text-sm font-semibold text-[var(--kyu-ink)]">
        Search quizzes, topics, or creators
      </label>
      <div className="relative flex min-w-0 items-center">
        <span className="pointer-events-none absolute left-3.5 text-[var(--kyu-muted)]" aria-hidden="true">{SEARCH_ICON}</span>
        <input
          id="quiz-library-search"
          type="search"
          value={localValue}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          spellCheck={false}
          className={cn(
            "h-12 w-full rounded-[.875rem] border border-[var(--kyu-border-strong)] bg-[var(--kyu-page)] pl-11 pr-11 text-sm text-[var(--kyu-ink)] outline-none",
            "placeholder:text-[var(--kyu-muted)] transition-[border-color,box-shadow] duration-150",
            "hover:border-[var(--kyu-purple)] focus:border-[var(--kyu-purple)] focus:ring-2 focus:ring-[var(--color-brand-focus)]",
            "disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-search-cancel-button]:hidden"
          )}
        />
        {localValue.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            aria-label="Clear quiz search"
            className="absolute right-2.5 inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--kyu-muted)] transition-colors hover:bg-[var(--kyu-purple-soft)] hover:text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] disabled:cursor-not-allowed"
          >
            {CLEAR_ICON}
          </button>
        )}
      </div>
    </div>
  );
}
