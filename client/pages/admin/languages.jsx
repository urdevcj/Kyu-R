import { useCallback, useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import LanguageManager from "@/components/admin/LanguageManager";
import Button from "@/components/ui/Button";
import { getAllLanguages } from "@/services/language.service";
import { useUiStore } from "@/store";

export default function AdminLanguagesPage() {
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const { toast } = useUiStore();

  const loadLanguages = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setLanguages(await getAllLanguages());
    } catch (error) {
      const message = error?.message || "Could not load languages.";
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadLanguages();
  }, [loadLanguages]);

  function handleCreated(language) {
    setLanguages((current) => [...current, language].sort((a, b) => a.name.localeCompare(b.name)));
  }

  function handleUpdated(language) {
    setLanguages((current) => current.map((item) => item.id === language.id ? language : item));
  }

  return (
    <div className="admin-page space-y-5">
      <PageHeader title="Languages" description="Manage quiz languages." />
      {loadError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)]"><p>{loadError}</p><Button type="button" size="sm" variant="secondary" onClick={loadLanguages}>Try again</Button></div>}
      <LanguageManager
        languages={languages}
        loading={loading}
        onLanguageCreated={handleCreated}
        onLanguageUpdated={handleUpdated}
      />
    </div>
  );
}

AdminLanguagesPage.layout = "admin";
