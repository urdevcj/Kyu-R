import { useState } from "react";
import { createSubject, toggleSubjectActive } from "@/services/subject.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import SubjectForm from "@/components/admin/SubjectForm";

const SUBJECT_ICON = (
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
      d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"
    />
  </svg>
);

const ADD_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
  </svg>
);

function SubjectRow({ subject, onToggle, toggling }) {
  const isToggling = toggling === subject.id;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">
          {subject.name}
        </span>
        {subject.questionCount != null && (
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            {subject.questionCount}{" "}
            {subject.questionCount === 1 ? "question" : "questions"}
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Badge
          variant={subject.isActive ? "success" : "default"}
          style="subtle"
          size="sm"
        >
          {subject.isActive ? "Active" : "Inactive"}
        </Badge>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onToggle(subject.id, subject.isActive)}
          loading={isToggling}
          disabled={isToggling}
        >
          {subject.isActive ? "Deactivate" : "Activate"}
        </Button>
      </div>
    </div>
  );
}

export default function SubjectManager({
  subjects,
  loading = false,
  onSubjectCreated,
  onSubjectToggled,
  className,
}) {
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [toggling, setToggling] = useState(null);

  async function handleToggle(subjectId, currentlyActive) {
    setToggling(subjectId);
    try {
      await toggleSubjectActive(subjectId, !currentlyActive);
      onSubjectToggled(subjectId, !currentlyActive);
      addToast({
        variant: "info",
        message: currentlyActive
          ? "Subject deactivated. It will no longer appear in quiz creation."
          : "Subject activated and available to quiz creators.",
      });
    } catch (err) {
      addToast({
        variant: "error",
        message: err.message ?? "Failed to update subject. Please try again.",
      });
    } finally {
      setToggling(null);
    }
  }

  async function handleCreate(name) {
    try {
      const created = await createSubject({ name });
      onSubjectCreated(created);
      setShowForm(false);
      addToast({ variant: "success", message: `Subject "${name}" created.` });
    } catch (err) {
      throw err;
    }
  }

  const activeSubjects = subjects?.filter((s) => s.isActive) ?? [];
  const inactiveSubjects = subjects?.filter((s) => !s.isActive) ?? [];

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 shadow-[0_3px_12px_rgb(20_20_40/0.04)]",
        "dark:border-neutral-800",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Subjects
          </span>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Manage the subject categories available for quiz creation.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={ADD_ICON}
          onClick={() => setShowForm((prev) => !prev)}
        >
          {showForm ? "Cancel" : "Add subject"}
        </Button>
      </div>

      {/* Inline creation form */}
      {showForm && (
        <SubjectForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Subject list */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Spinner size="sm" color="neutral" label="Loading subjects..." />
        </div>
      ) : !subjects || subjects.length === 0 ? (
        <EmptyState
          icon={SUBJECT_ICON}
          title="No subjects yet"
          description="Add the first subject to allow quiz creators to categorize their content."
          size="sm"
        />
      ) : (
        <div className="flex flex-col">
          {activeSubjects.length > 0 && (
            <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
              {activeSubjects.map((subject) => (
                <SubjectRow
                  key={subject.id}
                  subject={subject}
                  onToggle={handleToggle}
                  toggling={toggling}
                />
              ))}
            </div>
          )}

          {inactiveSubjects.length > 0 && (
            <div className="flex flex-col">
              {activeSubjects.length > 0 && (
                <div className="my-3 flex items-center gap-2">
                  <div className="h-px flex-1 bg-neutral-100 dark:bg-neutral-800" />
                  <span className="text-xs text-neutral-400 dark:text-neutral-500">
                    Inactive
                  </span>
                  <div className="h-px flex-1 bg-neutral-100 dark:bg-neutral-800" />
                </div>
              )}
              <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
                {inactiveSubjects.map((subject) => (
                  <SubjectRow
                    key={subject.id}
                    subject={subject}
                    onToggle={handleToggle}
                    toggling={toggling}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}