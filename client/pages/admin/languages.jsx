import { useCallback, useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import LanguageManager from "@/components/admin/LanguageManager";
import { getAllLanguages } from "@/services/language.service";
import { useUiStore } from "@/store";

export default function AdminLanguagesPage() {
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useUiStore();

  const loadLanguages = useCallback(async () => {
    setLoading(true);
    try {
      setLanguages(await getAllLanguages());
    } catch (error) {
      toast.error(error?.message || "Could not load languages.");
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
      <PageHeader title="Languages" description="Manage the languages available for quiz content." />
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
