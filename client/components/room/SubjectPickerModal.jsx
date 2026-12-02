import { useState } from "react";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

const CHECK_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z"
      clipRule="evenodd"
    />
  </svg>
);

function SubjectOption({ subject, isSelected, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(subject.id)}
      aria-pressed={isSelected}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset",
        isSelected
          ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]"
          : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
      )}
    >
      <span className="text-sm font-medium">{subject.name}</span>

      {isSelected && (
        <span className="text-brand">{CHECK_ICON}</span>
      )}
    </button>
  );
}

export default function SubjectPickerModal({
  isOpen,
  subjects,
  selectedIds,
  onConfirm,
  onClose,
}) {
  // Local draft — changes are not committed until the user confirms.
  const [draft, setDraft] = useState(selectedIds ?? []);

  function handleOpen() {
    // Sync draft with the latest confirmed selection when the modal opens.
    setDraft(selectedIds ?? []);
  }

  function handleToggle(subjectId) {
    setDraft((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  }

  function handleSelectAll() {
    setDraft(subjects.map((s) => s.id));
  }

  function handleClearAll() {
    setDraft([]);
  }

  function handleConfirm() {
    onConfirm(draft);
  }

  function handleClose() {
    // Discard the draft without committing on cancel.
    setDraft(selectedIds ?? []);
    onClose();
  }

  const allSelected = subjects.length > 0 && draft.length === subjects.length;
  const noneSelected = draft.length === 0;
  const selectedCount = draft.length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      onOpen={handleOpen}
      title="Select subjects"
      description="Choose the subjects to draw questions from. Leave all unselected to pool from every subject."
      size="sm"
    >
      <div className="flex flex-col gap-4">
        {/* Select all / Clear all */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--md-sys-color-outline-variant)] pb-3">
          <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {selectedCount === 0
              ? "None selected"
              : `${selectedCount} of ${subjects.length} selected`}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              disabled={allSelected}
              className={cn(
                "text-xs font-medium transition-colors",
                "text-brand hover:text-brand/80",
                "focus-visible:outline-none focus-visible:underline",
                allSelected && "cursor-not-allowed opacity-40"
              )}
            >
              Select all
            </button>

            <span className="text-[var(--md-sys-color-outline)]" aria-hidden="true">
              ·
            </span>

            <button
              type="button"
              onClick={handleClearAll}
              disabled={noneSelected}
              className={cn(
                "text-xs font-medium transition-colors",
                "text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]",
                "focus-visible:outline-none focus-visible:underline",
                noneSelected && "cursor-not-allowed opacity-40"
              )}
            >
              Clear all
            </button>
          </div>
        </div>

        {/* Subject list */}
        <div className="kyu-scroll-container flex flex-col max-h-72 overflow-y-auto -mx-1 px-1">
          {subjects.length === 0 ? (
            <p className="py-4 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
              No subjects available.
            </p>
          ) : (
            subjects.map((subject) => (
              <SubjectOption
                key={subject.id}
                subject={subject}
                isSelected={draft.includes(subject.id)}
                onToggle={handleToggle}
              />
            ))
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleConfirm}
          >
            Confirm
            {selectedCount > 0 && (
              <span className="ml-1.5 text-[var(--md-sys-color-on-primary)]/70">({selectedCount})</span>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}