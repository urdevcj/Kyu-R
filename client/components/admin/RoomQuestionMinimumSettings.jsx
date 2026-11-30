import { useEffect, useState } from "react";
import { getRoomQuestionMinimum, updateRoomQuestionMinimum } from "@/services/admin.service";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import ErrorMessage from "@/components/ui/ErrorMessage";
import Input from "@/components/ui/Input";
import { useToast } from "@/hooks/useToast";

const MINIMUM = 1;
const MAXIMUM = 32767;
const DEFAULT_MINIMUM = 50;

export default function RoomQuestionMinimumSettings({ canManage = false, className }) {
  const { addToast } = useToast();
  const [savedMinimum, setSavedMinimum] = useState(DEFAULT_MINIMUM);
  const [minimum, setMinimum] = useState(DEFAULT_MINIMUM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getRoomQuestionMinimum()
      .then((value) => {
        if (!active) return;
        const safeValue = Number.isInteger(value) && value >= MINIMUM && value <= MAXIMUM ? value : DEFAULT_MINIMUM;
        setSavedMinimum(safeValue);
        setMinimum(safeValue);
      })
      .catch((requestError) => {
        if (active) setError(requestError?.message ?? "Could not load the room question minimum.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const isDirty = minimum !== savedMinimum;

  function handleChange(event) {
    const raw = event.target.value;
    if (raw === "") {
      setMinimum("");
      return;
    }
    const parsed = Number(raw);
    if (Number.isInteger(parsed)) setMinimum(Math.max(MINIMUM, Math.min(MAXIMUM, parsed)));
  }

  async function handleSave() {
    if (!canManage || loading || saving || !isDirty) return;
    if (!Number.isInteger(minimum) || minimum < MINIMUM || minimum > MAXIMUM) {
      setError(`Enter a whole number between ${MINIMUM} and ${MAXIMUM}.`);
      return;
    }

    setSaving(true);
    setError("");
    try {
      const value = await updateRoomQuestionMinimum(minimum);
      setSavedMinimum(value);
      setMinimum(value);
      addToast({ variant: "success", message: "Room question minimum updated." });
    } catch (requestError) {
      setError(requestError?.message ?? "Could not update the room question minimum.");
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    setMinimum(savedMinimum);
    setError("");
  }

  return (
    <div className={cn("flex min-w-0 flex-col gap-4", className)}>
      <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
        Set the minimum number of available questions required across the selected published quizzes when a room is created. This is enforced by the server for every room creation.
      </p>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <label htmlFor="room-question-minimum" className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">
            Minimum questions
          </label>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Whole number from {MINIMUM.toLocaleString()} to {MAXIMUM.toLocaleString()}. Default: {DEFAULT_MINIMUM}.
          </p>
        </div>
        <Input
          id="room-question-minimum"
          type="number"
          min={MINIMUM}
          max={MAXIMUM}
          step={1}
          value={minimum}
          onChange={handleChange}
          disabled={loading || saving || !canManage}
          className="w-full sm:max-w-32"
          size="md"
        />
      </div>

      {!canManage && (
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Only Developer accounts can change this setting.
        </p>
      )}

      {error && <ErrorMessage variant="inline" message={error} />}

      {canManage && (
        <div className="flex flex-col-reverse gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-3 sm:flex-row sm:justify-end">
          {isDirty && (
            <Button type="button" variant="ghost" size="md" className="w-full sm:w-fit" onClick={handleDiscard} disabled={saving}>
              Discard
            </Button>
          )}
          <Button type="button" variant="primary" size="md" className="w-full sm:w-fit" onClick={handleSave} loading={saving} disabled={loading || saving || !isDirty || !Number.isInteger(minimum) || minimum < MINIMUM || minimum > MAXIMUM}>
            Save
          </Button>
        </div>
      )}
    </div>
  );
}
