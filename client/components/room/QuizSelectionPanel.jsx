import { useState } from "react";
import { useQuizLibrary } from "@/hooks/useQuizLibrary";
import { cn } from "@/utils/cn";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";

const SEARCH_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9z"
      clipRule="evenodd"
    />
  </svg>
);

const CHECK_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z"
      clipRule="evenodd"
    />
  </svg>
);

const QUIZ_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-9 5.25h.008v.008H12v-.008z"
    />
  </svg>
);

function QuizOption({ quiz, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(quiz.id)}
      aria-pressed={isSelected}
      className={cn(
        "flex w-full min-h-16 items-start gap-3 rounded-[var(--md-sys-shape-corner-medium)] border p-4 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]",
        isSelected
          ? "border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
          : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-high)]"
      )}
    >
      <div className="flex flex-1 flex-col gap-1.5 min-w-0">
        <span
          className={cn(
            "text-sm font-semibold leading-snug",
            isSelected
              ? "text-[var(--md-sys-color-on-primary-container)]"
              : "text-[var(--md-sys-color-on-surface)]"
          )}
        >
          {quiz.title}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <SubjectTag subject={quiz.subject} size="sm" />
          <DifficultyBadge difficulty={quiz.difficulty} size="sm" />
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            {quiz.questionCount}{" "}
            {quiz.questionCount === 1 ? "question" : "questions"}
          </span>
        </div>
      </div>

      {isSelected && (
        <span className="mt-0.5 text-[var(--md-sys-color-primary)]">{CHECK_ICON}</span>
      )}
    </button>
  );
}

export default function QuizSelectionPanel({
  selectedQuizId,
  onSelect,
  error,
  className,
}) {
  const [search, setSearch] = useState("");
  const { quizzes, loading } = useQuizLibrary({
    search,
    // Only the host's own published quizzes are selectable for a room.
    filter: "owned",
    status: "published",
  });

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1">
        <label htmlFor="room-quiz-search" className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">
          Search published quizzes
        </label>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Only your published quizzes are shown.
        </p>
      </div>

      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3">
          {SEARCH_ICON}
        </span>
        <input
          id="room-quiz-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your quizzes..."
          autoComplete="off"
          spellCheck={false}
          className={cn(
            "min-h-12 w-full rounded-[var(--md-sys-shape-corner-small)] border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] pl-10 pr-4 text-sm",
            "text-[var(--md-sys-color-on-surface)] placeholder:text-[var(--md-sys-color-on-surface-variant)]",
            "transition-colors focus:border-[var(--md-sys-color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20",
            "[&::-webkit-search-cancel-button]:hidden",
            error && "border-error focus:border-error focus:ring-error/20"
          )}
        />
      </div>

      {error && (
        <p className="text-sm text-[var(--md-sys-color-error)]">{error}</p>
      )}

      <div
        className={cn(
          "flex max-h-80 flex-col gap-2 overflow-y-auto rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-2"
        )}
      >
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner size="sm" color="neutral" label="Loading quizzes..." />
          </div>
        ) : !quizzes || quizzes.length === 0 ? (
          <EmptyState
            icon={QUIZ_ICON}
            title="No published quizzes"
            description={
              search
                ? "No quizzes match your search."
                : "Publish a quiz to use it in a room."
            }
            size="sm"
          />
        ) : (
          quizzes.map((quiz) => (
            <QuizOption
              key={quiz.id}
              quiz={quiz}
              isSelected={quiz.id === selectedQuizId}
              onSelect={onSelect}
            />
          ))
        )}
      </div>
    </div>
  );
}