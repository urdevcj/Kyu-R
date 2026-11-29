import { useState } from "react";
import { createLanguage, updateLanguage } from "@/services/language.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import LanguageForm from "@/components/admin/LanguageForm";

function LanguageRow({ language, onToggle, toggling }) {
  const busy = toggling === language.id;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] py-4 last:border-b-0">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-[var(--md-sys-color-on-surface)]">{language.name}</p>
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">ID: {language.id}</p>
      </div>
      <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:shrink-0 sm:justify-end">
        <Badge variant={language.isActive ? "success" : "default"} style="subtle" size="sm">
          {language.isActive ? "Active" : "Inactive"}
        </Badge>
        <Button type="button" variant="ghost" size="sm" onClick={() => onToggle(language)} loading={busy} disabled={busy}>
          {language.isActive ? "Deactivate" : "Activate"}
        </Button>
      </div>
    </div>
  );
}

export default function LanguageManager({ languages = [], loading = false, onLanguageCreated, onLanguageUpdated, className }) {
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [toggling, setToggling] = useState(null);

  async function handleCreate(name) {
    const created = await createLanguage({ name });
    if (!created?.id || !created?.name) {
      throw new Error("The language could not be created. Please try again.");
    }
    onLanguageCreated?.(created);
    setShowForm(false);
    addToast({ variant: "success", message: `Language "${name}" created.` });
  }

  async function handleToggle(language) {
    setToggling(language.id);
    try {
      const updated = await updateLanguage(language.id, { isActive: !language.isActive });
      if (!updated?.id || !updated?.name) {
        throw new Error("The language update returned an invalid response.");
      }
      onLanguageUpdated?.(updated);
      addToast({
        variant: "info",
        message: language.isActive
          ? "Language deactivated. Existing quizzes keep their language tags."
          : "Language activated and available for quiz creation.",
      });
    } catch (error) {
      addToast({ variant: "error", message: error?.message || "Could not update language." });
    } finally {
      setToggling(null);
    }
  }

  const active = languages.filter((language) => language.isActive);
  const inactive = languages.filter((language) => !language.isActive);

  return (
    <section className={cn("flex flex-col gap-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Languages</h2>
          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Manage the languages quiz creators can assign to quizzes.</p>
        </div>
        <Button type="button" size="md" className="w-full sm:w-fit" onClick={() => setShowForm((value) => !value)}>
          {showForm ? "Cancel" : "Add language"}
        </Button>
      </div>

      {showForm && <LanguageForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}

      {loading ? (
        <div className="flex justify-center py-8"><Spinner size="sm" color="neutral" label="Loading languages..." /></div>
      ) : languages.length === 0 ? (
        <EmptyState title="No languages yet" description="Add a language to make it available in quiz creation." size="sm" />
      ) : (
        <div className="flex flex-col">
          {active.length > 0 && <div className="flex flex-col">{active.map((language) => <LanguageRow key={language.id} language={language} onToggle={handleToggle} toggling={toggling} />)}</div>}
          {inactive.length > 0 && (
            <div>
              {active.length > 0 && <div className="my-3 flex items-center gap-2"><div className="h-px flex-1 bg-[var(--md-sys-color-outline-variant)]" /><span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Inactive</span><div className="h-px flex-1 bg-[var(--md-sys-color-outline-variant)]" /></div>}
              <div className="flex flex-col">{inactive.map((language) => <LanguageRow key={language.id} language={language} onToggle={handleToggle} toggling={toggling} />)}</div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
