import { useEffect, useState } from "react";
import { useToast } from "@/hooks/useToast";
import { Roles } from "@/utils/roles";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Input from "@/components/ui/Input";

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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">
            {label}
          </span>
          <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {description}
          </p>
        </div>

        <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={disabled || atMin}
            aria-label={`Decrease ${label}`}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-on-surface)]/[0.08]",
              "text-[var(--md-sys-color-on-surface-variant)] hover:text-[var(--md-sys-color-on-surface)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2",
              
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

          <Input
            type="number"
            value={value}
            onChange={handleInputChange}
            min={min}
            max={max}
            disabled={disabled}
            aria-label={label}
            className="w-20 text-center font-semibold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            size="md"
            fullWidth={false}
          />

          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={disabled || atMax}
            aria-label={`Increase ${label}`}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--md-sys-color-outline)] text-[var(--md-sys-color-on-surface-variant)] transition-colors",
              "hover:bg-[var(--md-sys-color-on-surface)]/[0.08] hover:text-[var(--md-sys-color-on-surface)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2",
              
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
  canManage = false,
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
    if (!canManage || !isDirty || loading) return;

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
        "flex min-w-0 flex-col gap-5",
        className
      )}
    >
      <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
        Platform-wide limits on simultaneous active rooms per role. Researcher and Developer accounts are uncapped.
      </p>

      <div className="flex flex-col gap-5 divide-y divide-[var(--md-sys-color-outline-variant)]">
        {CAP_DEFINITIONS.map((def, index) => (
          <div key={def.key} className={cn(index > 0 && "pt-5")}>
            <CapRow
              definition={def}
              value={caps[def.key]}
              onChange={handleChange}
              disabled={loading || !canManage}
            />
          </div>
        ))}
      </div>

      {!canManage && <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Only Developer accounts can change room capacity settings.</p>}

      {error && <ErrorMessage variant="inline" message={error} />}

      <div className="flex flex-col-reverse gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-3 sm:flex-row sm:justify-end">
        {isDirty && (
          <Button
            type="button"
            variant="ghost"
            size="md"
            className="w-full sm:w-fit"
            onClick={handleReset}
            disabled={loading || !canManage}
          >
            Discard
          </Button>
        )}

        <Button
          type="button"
          variant="primary"
          size="md"
          className="w-full sm:w-fit"
          loading={loading}
          disabled={loading || !canManage || !isDirty}
          onClick={handleSave}
        >
          Save
        </Button>
      </div>
    </div>
  );
}