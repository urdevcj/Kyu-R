import { useMemo, useState } from "react";
import KyuIcon from "@/components/icons";
import { createLanguage, updateLanguage } from "@/services/language.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import LanguageForm from "@/components/admin/LanguageForm";

const ADD_ICON = <KyuIcon name="add" className="size-4" />;

function Metric({ label, value, icon, tone = "violet" }) {
  return <div className={cn("kyu-language-metric", `is-${tone}`)}>
    <span className="kyu-language-metric-icon" aria-hidden="true"><KyuIcon name={icon} className="size-4" /></span>
    <strong>{value}</strong><span>{label}</span>
  </div>;
}

function LanguageRow({ language, onToggle, toggling }) {
  const busy = toggling === language.id;
  const active = Boolean(language.isActive);
  return <article className="kyu-language-row">
    <div className="kyu-language-row-main">
      <span className="kyu-language-row-icon" aria-hidden="true"><KyuIcon name="globe" className="size-5" /></span>
      <div className="min-w-0 flex-1">
        <h3 className="kyu-language-row-title">{language.name}</h3>
        <p className="kyu-language-row-meta">Language record <span>#{language.id}</span></p>
      </div>
    </div>
    <div className="kyu-language-row-actions">
      <Badge variant={active ? "brand" : "default"} style="subtle" size="sm">{active ? "Active" : "Inactive"}</Badge>
      <Button type="button" variant="secondary" size="sm" onClick={() => onToggle(language)} loading={busy} disabled={busy} aria-label={`${active ? "Deactivate" : "Activate"} ${language.name}`}>
        {active ? "Deactivate" : "Activate"}
      </Button>
    </div>
  </article>;
}

export default function LanguageManager({ languages = [], loading = false, onLanguageCreated, onLanguageUpdated, className }) {
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const activeCount = languages.filter((item) => item.isActive).length;
  const inactiveCount = languages.length - activeCount;
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return languages
      .filter((item) => filter === "all" || (filter === "active" ? item.isActive : !item.isActive))
      .filter((item) => item.name.toLowerCase().includes(query) || String(item.id).includes(query))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [languages, filter, search]);

  async function handleCreate(name) {
    const created = await createLanguage({ name });
    if (!created?.id || !created?.name) throw new Error("The language could not be created. Please try again.");
    onLanguageCreated?.(created);
    setShowForm(false);
    addToast({ variant: "success", message: `Language "${name}" created.` });
  }

  async function handleToggle(language) {
    setToggling(language.id);
    try {
      const updated = await updateLanguage(language.id, { isActive: !language.isActive });
      if (!updated?.id || !updated?.name) throw new Error("The language update returned an invalid response.");
      onLanguageUpdated?.(updated);
      addToast({ variant: "info", message: language.isActive ? "Language deactivated. Existing quizzes keep their language tags." : "Language activated and available for quiz creation." });
    } catch (error) {
      addToast({ variant: "error", message: error?.message || "Could not update language." });
    } finally {
      setToggling(null);
    }
  }

  return <section className={cn("kyu-admin-catalog kyu-admin-languages", className)}>
    <div className="kyu-language-metrics" aria-label="Language totals">
      <Metric icon="globe" label="Total languages" value={loading ? "—" : languages.length} />
      <Metric icon="checkCircle" label="Active" value={loading ? "—" : activeCount} tone="active" />
      <Metric icon="archive" label="Inactive" value={loading ? "—" : inactiveCount} tone="neutral" />
    </div>
    <div className="kyu-language-panel">
      <header className="kyu-language-panel-head">
        <div className="min-w-0"><h2>Language directory</h2><p>Manage the languages available for quiz content.</p></div>
        <Button type="button" variant="primary" size="md" className="w-full sm:w-fit" leftIcon={ADD_ICON} onClick={() => setShowForm((value) => !value)} aria-expanded={showForm} aria-controls="kyu-language-create-form">
          {showForm ? "Close form" : "Add language"}
        </Button>
      </header>
      <div id="kyu-language-create-form" className="kyu-language-form-wrap" hidden={!showForm}>
        {showForm && <LanguageForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}
      </div>
      <div className="kyu-language-toolbar">
        <label className="kyu-language-search">
          <KyuIcon name="search" className="size-4" aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search languages or record IDs" aria-label="Search languages or record IDs" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><KyuIcon name="close" className="size-4" /></button>}
        </label>
        <div className="kyu-language-filters" role="group" aria-label="Filter languages">
          {[
            { value: "all", label: "All", count: languages.length },
            { value: "active", label: "Active", count: activeCount },
            { value: "inactive", label: "Inactive", count: inactiveCount },
          ].map((item) => <button key={item.value} type="button" className={filter === item.value ? "is-active" : ""} aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}>
            <span>{item.label}</span><span className="kyu-language-filter-count">{item.count}</span>
          </button>)}
        </div>
      </div>
      <div className="kyu-language-list-heading"><span>Language</span><span>Status and actions</span></div>
      {loading ? <div className="kyu-language-loading" role="status"><Spinner size="sm" color="neutral" label="Loading languages..." /></div> :
        languages.length === 0 ? <EmptyState title="No languages yet" description="Add a language to make it available in quiz creation." size="sm" /> :
        filtered.length === 0 ? <div className="kyu-language-no-results">
          <span className="kyu-language-no-results-icon" aria-hidden="true"><KyuIcon name="search" className="size-5" /></span>
          <p>No languages found</p><span>Try another name or record ID, or change the status filter.</span>
          {(search || filter !== "all") && <Button type="button" variant="ghost" size="sm" onClick={() => { setSearch(""); setFilter("all"); }}>Clear filters</Button>}
        </div> : <div className="kyu-language-rows" aria-live="polite">
          {filtered.map((language) => <LanguageRow key={language.id} language={language} onToggle={handleToggle} toggling={toggling} />)}
        </div>}
      <footer className="kyu-language-footer" aria-live="polite">
        <span>Showing languages</span><strong>{loading ? "—" : filtered.length} <span>of</span> {loading ? "—" : languages.length}</strong>
      </footer>
    </div>
  </section>;
}
