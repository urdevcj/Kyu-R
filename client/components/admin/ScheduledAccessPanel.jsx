import { useState } from "react";
import { updateScheduledAccess } from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import ErrorMessage from "@/components/ui/ErrorMessage";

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

export default function ScheduledAccessPanel({
  settings,
  onSettingsUpdated,
  className,
}) {
  const { addToast } = useToast();

  const [enabled, setEnabled] = useState(settings?.scheduledAccess ?? false);
  const [startTime, setStartTime] = useState(settings?.accessStartTime ?? "08:00");
  const [endTime, setEndTime] = useState(settings?.accessEndTime ?? "17:00");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const isDirty =
    enabled !== (settings?.scheduledAccess ?? false) ||
    startTime !== (settings?.accessStartTime ?? "08:00") ||
    endTime !== (settings?.accessEndTime ?? "17:00");

  function handleToggle() {
    setEnabled((prev) => !prev);
    if (error) setError(null);
  }

  function handleTimeChange(key, value) {
    if (key === "start") setStartTime(value);
    else setEndTime(value);
    if (error) setError(null);
  }

  function validate() {
    if (!enabled) return null;
    if (!startTime || !endTime) return "Both start and end times are required.";
    if (startTime >= endTime)
      return "Start time must be before end time.";
    return null;
  }

  async function handleSave() {
    if (!isDirty || loading) return;

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const updated = {
        scheduledAccess: enabled,
        accessStartTime: enabled ? startTime : null,
        accessEndTime: enabled ? endTime : null,
      };

      await updateScheduledAccess(updated);
      onSettingsUpdated(updated);
      addToast({ variant: "success", message: "Access schedule updated." });
    } catch (err) {
      setError(err.message ?? "Failed to save schedule. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setEnabled(settings?.scheduledAccess ?? false);
    setStartTime(settings?.accessStartTime ?? "08:00");
    setEndTime(settings?.accessEndTime ?? "17:00");
    setError(null);
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-5 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Scheduled access
        </span>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Restrict platform access to a specific time window in Philippine
          Standard Time.
        </p>
      </div>

      {/* Toggle */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
            Enable scheduled access
          </span>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            When enabled, students can only access the platform during the
            defined window.
          </span>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={handleToggle}
          disabled={loading}
          aria-label="Toggle scheduled access"
          className={cn(
            "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
            enabled ? "bg-brand" : "bg-neutral-200 dark:bg-neutral-700",
            loading && "cursor-not-allowed opacity-60"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200",
              enabled ? "translate-x-5" : "translate-x-0"
            )}
          />
        </button>
      </div>

      {/* Time inputs — only shown when enabled */}
      {enabled && (
        <div className="flex flex-col gap-4 rounded-xl border border-neutral-100 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-800/50">
          <div className="grid grid-cols-2 gap-3">
            <Input
              id="access-start"
              label="Start time (PST)"
              type="time"
              value={startTime}
              onChange={(e) => handleTimeChange("start", e.target.value)}
              disabled={loading}
              fullWidth
            />

            <Input
              id="access-end"
              label="End time (PST)"
              type="time"
              value={endTime}
              onChange={(e) => handleTimeChange("end", e.target.value)}
              disabled={loading}
              fullWidth
            />
          </div>

          {/* Callout */}
          <div className="flex gap-2.5 rounded-lg border border-brand/20 bg-brand/5 px-3 py-2 dark:border-brand/15 dark:bg-brand/10">
            <span className="text-brand">{INFO_ICON}</span>
            <p className="text-xs leading-snug text-neutral-600 dark:text-neutral-300">
              Researcher and Developer accounts are not restricted by the
              access window.
            </p>
          </div>
        </div>
      )}

      {error && <ErrorMessage variant="inline" message={error} />}

      {/* Footer */}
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