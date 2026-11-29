import { useState } from "react";
import { cn } from "@/utils/cn";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const MIN_LENGTH = 3;
const MAX_LENGTH = 60;

export default function SubjectForm({ onSubmit, onCancel, className }) {
  const [name, setName] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  function validate() {
    const trimmed = name.trim();
    if (!trimmed) return "Subject name is required.";
    if (trimmed.length < MIN_LENGTH)
      return `Subject name must be at least ${MIN_LENGTH} characters.`;
    if (trimmed.length > MAX_LENGTH)
      return `Subject name cannot exceed ${MAX_LENGTH} characters.`;
    return null;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await onSubmit(name.trim());
      setName("");
    } catch (err) {
      // onSubmit re-throws server errors — display them inline.
      setError(err.message ?? "Failed to create subject. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    setName(e.target.value);
    if (error) setError(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        "flex flex-col gap-3 rounded-xl border border-fuchsia-300/40 bg-gradient-to-r from-pink-500/5 via-fuchsia-500/5 to-violet-500/5 p-4",
        "dark:border-fuchsia-400/20 dark:from-pink-400/5 dark:via-fuchsia-400/5 dark:to-violet-400/5",
        className
      )}
    >
      <span className="text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300">
        New subject
      </span>

      <Input
        id="subject-name"
        type="text"
        value={name}
        onChange={handleChange}
        placeholder="e.g. Filipino Language Arts"
        error={error}
        maxLength={MAX_LENGTH}
        showCount
        disabled={loading}
        autoFocus
        fullWidth
      />

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="sm"
          loading={loading}
          disabled={loading || !name.trim()}
        >
          Create
        </Button>
      </div>
    </form>
  );
}