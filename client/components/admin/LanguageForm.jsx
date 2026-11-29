import { useState } from "react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const MIN_LENGTH = 2;
const MAX_LENGTH = 50;

export default function LanguageForm({ onSubmit, onCancel }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();

    if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
      setError("Language name must be between 2 and 50 characters.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await onSubmit(trimmed);
      setName("");
    } catch (submitError) {
      setError(submitError?.message || "Could not create language.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4">
      <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">New language</span>
      <Input
        id="language-name"
        label="Language name"
        value={name}
        onChange={(event) => { setName(event.target.value); setError(""); }}
        placeholder="e.g. Cebuano"
        error={error}
        maxLength={MAX_LENGTH}
        disabled={loading}
        autoFocus
        fullWidth
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" size="md" className="w-full sm:w-fit" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button type="submit" size="md" className="w-full sm:w-fit" loading={loading} disabled={loading || !name.trim()}>Create language</Button>
      </div>
    </form>
  );
}
