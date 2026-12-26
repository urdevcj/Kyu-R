import { useCallback, useEffect, useState } from "react";
import { KyuIcon } from "../../components/icons";
import LanguageManager from "../../components/admin/LanguageManager";
import Button from "../../components/ui/Button";
import { getAllLanguages } from "../../services/language.service";
import { useUiStore } from "../../store";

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

  useEffect(() => { loadLanguages(); }, [loadLanguages]);

  function handleCreated(language) {
    setLanguages((current) => [...current, language].sort((a, b) => a.name.localeCompare(b.name)));
  }

  function handleUpdated(language) {
    setLanguages((current) => current.map((item) => item.id === language.id ? language : item));
  }

  return (
    <main className="admin-page kyu-admin-languages-page space-y-5 sm:space-y-6">
      <header className="kyu-language-page-header">
        <div className="kyu-language-page-icon" aria-hidden="true"><KyuIcon name="globe" className="size-6" /></div>
        <div className="min-w-0">
          <p className="kyu-language-page-eyebrow">ADMIN / CATALOG</p>
          <h1>Languages</h1>
          <p>Manage the languages available across quizzes.</p>
        </div>
      </header>
      {loadError && (
        <div role="alert" className="kyu-language-error">
          <span className="kyu-language-error-icon" aria-hidden="true"><KyuIcon name="warning" className="size-5" /></span>
          <p>{loadError}</p>
          <Button type="button" size="sm" variant="secondary" onClick={loadLanguages}>Try again</Button>
        </div>
      )}
      <LanguageManager languages={languages} loading={loading} onLanguageCreated={handleCreated} onLanguageUpdated={handleUpdated} />
    </main>
  );
}

AdminLanguagesPage.layout = "admin";
