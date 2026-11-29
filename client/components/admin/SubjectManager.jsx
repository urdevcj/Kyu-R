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
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] py-4 last:border-b-0">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="truncate text-sm font-medium text-[var(--md-sys-color-on-surface)]">
          {subject.name}
        </span>
        {subject.questionCount != null && (
          <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {subject.questionCount}{" "}
            {subject.questionCount === 1 ? "question" : "questions"}
          </span>
        )}
      </div>

      <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:shrink-0 sm:justify-end">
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
      const updated = await toggleSubjectActive(subjectId, !currentlyActive);
      if (!updated?.id) throw new Error("The subject update returned an invalid response.");
      onSubjectToggled(subjectId, updated.isActive);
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
      if (!created?.id) throw new Error("The subject could not be created. Please try again.");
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
        "flex flex-col gap-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5",
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
            Subjects
          </span>
          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Manage the subject categories available for quiz creation.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="md"
          className="w-full sm:w-fit"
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
            <div className="flex flex-col">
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
                  <div className="h-px flex-1 bg-[var(--md-sys-color-outline-variant)]" />
                  <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                    Inactive
                  </span>
                  <div className="h-px flex-1 bg-[var(--md-sys-color-outline-variant)]" />
                </div>
              )}
              <div className="flex flex-col ">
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