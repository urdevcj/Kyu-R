import { useState, useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

const SEARCH_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 text-neutral-400 dark:text-neutral-500"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9z"
      clipRule="evenodd"
    />
  </svg>
);

const CLEAR_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
  </svg>
);

export default function QuizSearchBar({
  value,
  onChange,
  onClear,
  placeholder = "Search quizzes...",
  debounceMs = 300,
  disabled = false,
  className,
}) {
  const [localValue, setLocalValue] = useState(value ?? "");
  const debounceTimer = useRef(null);

  // Keep local state in sync when the parent resets the value externally.
  useEffect(() => {
    setLocalValue(value ?? "");
  }, [value]);

  function handleChange(e) {
    const next = e.target.value;
    setLocalValue(next);

    clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      onChange(next);
    }, debounceMs);
  }

  function handleClear() {
    clearTimeout(debounceTimer.current);
    setLocalValue("");
    if (typeof onClear === "function") {
      onClear();
    } else if (typeof onChange === "function") {
      onChange("");
    }
  }

  // Clean up the pending debounce on unmount.
  useEffect(() => {
    return () => clearTimeout(debounceTimer.current);
  }, []);

  return (
    <div
      role="search"
      className={cn("relative flex items-center", className)}
    >
      <span className="pointer-events-none absolute left-3">
        {SEARCH_ICON}
      </span>

      <input
        type="search"
        value={localValue}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-label="Search quizzes"
        autoComplete="off"
        spellCheck={false}
        className={cn(
          "h-10 w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-9 text-sm text-neutral-900",
          "placeholder:text-neutral-400",
          "transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50",
          "dark:placeholder:text-neutral-500 dark:focus:border-brand",
          // Hides the browser's native clear button on search inputs in webkit.
          "[&::-webkit-search-cancel-button]:hidden"
        )}
      />

      {localValue && (
        <button
          type="button"
          onClick={handleClear}
          disabled={disabled}
          aria-label="Clear search"
          className={cn(
            "absolute right-3 flex h-5 w-5 items-center justify-center rounded",
            "text-neutral-400 transition-colors hover:text-neutral-700",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
            "dark:text-neutral-500 dark:hover:text-neutral-200",
            "disabled:cursor-not-allowed"
          )}
        >
          {CLEAR_ICON}
        </button>
      )}
    </div>
  );
}