import { useEffect, useState } from "react";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import ErrorMessage from "@/components/ui/ErrorMessage";

export default function ScheduledAccessPanel({ settings, onSettingsUpdated, className }) {
  const { addToast } = useToast();
  const [enabled, setEnabled] = useState(Boolean(settings?.enabled));
  const [scope, setScope] = useState(settings?.scope ?? "multiplayer");
  const [startTime, setStartTime] = useState(settings?.startTime ?? "08:00");
  const [endTime, setEndTime] = useState(settings?.endTime ?? "17:00");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setEnabled(Boolean(settings?.enabled));
    setScope(settings?.scope ?? "multiplayer");
    setStartTime(settings?.startTime ?? "08:00");
    setEndTime(settings?.endTime ?? "17:00");
  }, [settings]);

  const isDirty = enabled !== Boolean(settings?.enabled) || scope !== (settings?.scope ?? "multiplayer") || startTime !== (settings?.startTime ?? "08:00") || endTime !== (settings?.endTime ?? "17:00");

  async function handleSave() {
    if (!isDirty || loading) return;
    if (enabled && (!startTime || !endTime || startTime >= endTime)) {
      setError("Enter a valid time range. The start time must be before the end time.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const updated = await onSettingsUpdated({ enabled, scope: enabled ? scope : null, startTime: enabled ? startTime : null, endTime: enabled ? endTime : null });
      if (updated === false) throw new Error("Could not update scheduled access.");
      addToast({ variant: "success", message: "Access schedule updated." });
    } catch (err) {
      setError(err.message ?? "Failed to save schedule. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setEnabled(Boolean(settings?.enabled));
    setScope(settings?.scope ?? "multiplayer");
    setStartTime(settings?.startTime ?? "08:00");
    setEndTime(settings?.endTime ?? "17:00");
    setError(null);
  }

  return (
    <div className={cn("flex flex-col gap-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-5", className)}>
      <div>
        <h3 className="text-sm font-semibold text-[var(--color-text)]">Scheduled access</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">Restrict access to a time window in Philippine Standard Time.</p>
      </div>
      <label className="flex items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-4 py-3 text-sm">
        <span className="font-medium text-[var(--color-text)]">Enable scheduled access</span>
        <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} disabled={loading} />
      </label>
      {enabled && <>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-[var(--color-text)]">
          Access scope
          <select className="min-h-11 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2.5 text-sm text-[var(--color-text)] transition-colors focus:border-[var(--color-brand)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/20 disabled:cursor-not-allowed disabled:opacity-60" value={scope} onChange={(event) => setScope(event.target.value)} disabled={loading}>
            <option value="multiplayer">Multiplayer only</option>
            <option value="platform_wide">Entire platform</option>
          </select>
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input id="scheduled-access-start" label="Start time (PHT)" type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} disabled={loading} fullWidth />
          <Input id="scheduled-access-end" label="End time (PHT)" type="time" value={endTime} onChange={(event) => setEndTime(event.target.value)} disabled={loading} fullWidth />
        </div>
      </>}
      {error && <ErrorMessage variant="banner" message={error} />}
      <div className="flex justify-end gap-3">
        {isDirty && <Button type="button" variant="ghost" size="sm" onClick={handleReset} disabled={loading}>Discard</Button>}
        <Button type="button" variant="primary" size="sm" onClick={handleSave} loading={loading} disabled={!isDirty || loading}>Save changes</Button>
      </div>
    </div>
  );
}
