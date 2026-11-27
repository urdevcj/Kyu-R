import { cn } from "@/utils/cn";
import { SUBJECTS } from "@/utils/constants";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Divider from "@/components/ui/Divider";
import SubjectPickerModal from "@/components/room/SubjectPickerModal";
import { useState } from "react";

const INFO_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 shrink-0 mt-0.5"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9z"
      clipRule="evenodd"
    />
  </svg>
);

const ADD_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
  </svg>
);

const REMOVE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
    <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
  </svg>
);

export default function SmartRandomConfigPanel({
  config,
  subjects,
  onChange,
  disabled = false,
  className,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const selectedSubjects = (config.subjectIds ?? [])
    .map((id) => subjects?.find((s) => s.id === id))
    .filter(Boolean);

  const questionCount = config.questionCount ?? 10;
  const hasSubjects = selectedSubjects.length > 0;

  function handleSubjectRemove(subjectId) {
    onChange({
      ...config,
      subjectIds: (config.subjectIds ?? []).filter((id) => id !== subjectId),
    });
  }

  function handleSubjectsConfirm(subjectIds) {
    onChange({ ...config, subjectIds });
    setPickerOpen(false);
  }

  function handleCountChange(delta) {
    const next = Math.max(5, Math.min(50, questionCount + delta));
    onChange({ ...config, questionCount: next });
  }

  return (
    <>
      <div
        className={cn(
          "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
          "dark:border-neutral-800 dark:bg-neutral-900",
          className
        )}
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Smart Random
          </span>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Pulls questions from the library across selected subjects.
          </p>
        </div>

        {/* Info callout */}
        <div className="flex gap-2.5 rounded-lg border border-brand/20 bg-brand/5 px-3 py-2.5 dark:border-brand/15 dark:bg-brand/10">
          <span className="text-brand">{INFO_ICON}</span>
          <p className="text-xs leading-snug text-neutral-600 dark:text-neutral-300">
            Questions are randomly selected from published quizzes in the
            chosen subjects. Players may see different questions each session.
          </p>
        </div>

        <Divider decorative />

        {/* Subject selection */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Subjects
              {hasSubjects && (
                <span className="ml-1.5 text-neutral-400 dark:text-neutral-500">
                  ({selectedSubjects.length})
                </span>
              )}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={ADD_ICON}
              onClick={() => setPickerOpen(true)}
              disabled={disabled}
            >
              {hasSubjects ? "Edit" : "Add subjects"}
            </Button>
          </div>

          {hasSubjects ? (
            <div className="flex flex-wrap gap-1.5">
              {selectedSubjects.map((subject) => (
                <span
                  key={subject.id}
                  className={cn(
                    "flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 py-0.5 pl-2.5 pr-1.5",
                    "dark:border-neutral-700 dark:bg-neutral-800"
                  )}
                >
                  <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                    {subject.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSubjectRemove(subject.id)}
                    disabled={disabled}
                    aria-label={`Remove ${subject.name}`}
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-full transition-colors",
                      "text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700",
                      "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand",
                      "dark:text-neutral-500 dark:hover:bg-neutral-700 dark:hover:text-neutral-200",
                      disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    {REMOVE_ICON}
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              No subjects selected — all published questions will be pooled.
            </p>
          )}
        </div>

        <Divider decorative />

        {/* Question count */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Question count
            </span>
            <span className="text-xs text-neutral-400 dark:text-neutral-500">
              Between 5 and 50.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleCountChange(-5)}
              disabled={disabled || questionCount <= 5}
              aria-label="Decrease question count"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 transition-colors",
                "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
                (disabled || questionCount <= 5) && "cursor-not-allowed opacity-40"
              )}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M4 10a.75.75 0 0 1 .75-.75h10.5a.75.75 0 0 1 0 1.5H4.75A.75.75 0 0 1 4 10z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            <span
              aria-live="polite"
              aria-label={`${questionCount} questions`}
              className="w-8 text-center text-sm font-semibold tabular-nums text-neutral-900 dark:text-neutral-50"
            >
              {questionCount}
            </span>

            <button
              type="button"
              onClick={() => handleCountChange(5)}
              disabled={disabled || questionCount >= 50}
              aria-label="Increase question count"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 transition-colors",
                "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
                (disabled || questionCount >= 50) && "cursor-not-allowed opacity-40"
              )}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <SubjectPickerModal
        isOpen={pickerOpen}
        subjects={subjects ?? []}
        selectedIds={config.subjectIds ?? []}
        onConfirm={handleSubjectsConfirm}
        onClose={() => setPickerOpen(false)}
      />
    </>
  );
}