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
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 rounded-xl border border-fuchsia-300/40 bg-gradient-to-r from-pink-500/5 via-fuchsia-500/5 to-violet-500/5 p-4 dark:border-fuchsia-400/20 dark:from-pink-400/5 dark:via-fuchsia-400/5 dark:to-violet-400/5">
      <span className="text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300">New language</span>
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
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={loading}>Cancel</Button>
        <Button type="submit" size="sm" loading={loading} disabled={loading || !name.trim()}>Create language</Button>
      </div>
    </form>
  );
}
