import { useEffect, useState } from "react";
import { useToast } from "@/hooks/useToast";
import { Roles } from "@/utils/roles";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";

const CAP_DEFINITIONS = [
  {
    role: Roles.STUDENT,
    label: "Student room cap",
    description:
      "Maximum number of active rooms hosted by Student accounts simultaneously.",
    key: "studentCap",
    min: 1,
    max: 50,
  },
  {
    role: Roles.TEACHER,
    label: "Teacher room cap",
    description:
      "Maximum number of active rooms hosted by Teacher accounts simultaneously.",
    key: "teacherCap",
    min: 1,
    max: 50,
  },
];

function CapRow({ definition, value, onChange, disabled }) {
  const { label, description, key, min, max } = definition;
  const atMin = value <= min;
  const atMax = value >= max;

  function handleStep(delta) {
    const next = Math.max(min, Math.min(max, value + delta));
    if (next !== value) onChange(key, next);
  }

  function handleInputChange(e) {
    const parsed = parseInt(e.target.value, 10);
    if (isNaN(parsed)) return;
    onChange(key, Math.max(min, Math.min(max, parsed)));
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
            {label}
          </span>
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            {description}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={disabled || atMin}
            aria-label={`Decrease ${label}`}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] transition-colors hover:bg-[var(--color-bg-muted)]",
              "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
              "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
              (disabled || atMin) && "cursor-not-allowed opacity-40"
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

          <input
            type="number"
            value={value}
            onChange={handleInputChange}
            min={min}
            max={max}
            disabled={disabled}
            aria-label={label}
            className={cn(
              "h-9 w-16 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] text-center text-sm font-semibold tabular-nums",
              "text-[var(--color-text)] transition-colors",
              "focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20",
              "dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50",
              "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              disabled && "cursor-not-allowed opacity-60"
            )}
          />

          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={disabled || atMax}
            aria-label={`Increase ${label}`}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] transition-colors",
              "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] focus-visible:ring-offset-2",
              "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
              (disabled || atMax) && "cursor-not-allowed opacity-40"
            )}
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RoomCapSettings({
  settings,
  onSettingsUpdated,
  className,
}) {
  const { addToast } = useToast();

  const [caps, setCaps] = useState({
    studentCap: settings?.studentCap ?? 5,
    teacherCap: settings?.teacherCap ?? 10,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setCaps({ studentCap: settings?.studentCap ?? 5, teacherCap: settings?.teacherCap ?? 10 });
  }, [settings?.studentCap, settings?.teacherCap]);

  const isDirty =
    caps.studentCap !== (settings?.studentCap ?? 5) ||
    caps.teacherCap !== (settings?.teacherCap ?? 10);

  function handleChange(key, value) {
    setCaps((prev) => ({ ...prev, [key]: value }));
    if (error) setError(null);
  }

  async function handleSave() {
    if (!isDirty || loading) return;

    setError(null);
    setLoading(true);

    try {
      const saved = await onSettingsUpdated(caps);
      if (saved === false) throw new Error("Could not update room caps.");
      addToast({ variant: "success", message: "Room caps updated." });
    } catch (err) {
      setError(err.message ?? "Failed to save room caps. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setCaps({
      studentCap: settings?.studentCap ?? 5,
      teacherCap: settings?.teacherCap ?? 10,
    });
    setError(null);
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-5",
        "dark:border-neutral-800",
        className
      )}
    >
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-[var(--color-text)]">
          Room caps
        </span>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Platform-wide limits on simultaneous active rooms per role.
          Researcher and Developer accounts are uncapped.
        </p>
      </div>

      <div className="flex flex-col gap-5 divide-y divide-neutral-100 dark:divide-neutral-800">
        {CAP_DEFINITIONS.map((def, index) => (
          <div key={def.key} className={cn(index > 0 && "pt-5")}>
            <CapRow
              definition={def}
              value={caps[def.key]}
              onChange={handleChange}
              disabled={loading}
            />
          </div>
        ))}
      </div>

      {error && <ErrorMessage variant="inline" message={error} />}

      <div className="flex items-center justify-end gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
        {isDirty && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={loading}
          >
            Discard
          </Button>
        )}

        <Button
          type="button"
          variant="primary"
          size="sm"
          loading={loading}
          disabled={loading || !isDirty}
          onClick={handleSave}
        >
          Save
        </Button>
      </div>
    </div>
  );
}