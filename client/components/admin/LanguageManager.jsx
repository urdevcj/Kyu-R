import { useEffect, useMemo, useRef, useState } from "react";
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
    <article data-kyu-catalog-row className="kyu-catalog-row">
      <div className="kyu-catalog-row-main">
        <span className="kyu-catalog-row-symbol kyu-catalog-language-symbol" aria-hidden="true">文</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{language.name}</p>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">Record ID <span className="font-mono">{language.id}</span></p>
        </div>
      </div>
      <div className="kyu-catalog-row-actions">
        <Badge variant={language.isActive ? "success" : "default"} style="subtle" size="sm">{language.isActive ? "Active" : "Inactive"}</Badge>
        <Button type="button" variant="ghost" size="sm" onClick={() => onToggle(language)} loading={busy} disabled={busy}>{language.isActive ? "Deactivate" : "Activate"}</Button>
      </div>
    </article>
  );
}

function Metric({ label, value, code }) {
  return <div className="kyu-catalog-metric" data-kyu-catalog-reveal><span className="kyu-catalog-metric-code">{code}</span><strong>{value}</strong><span>{label}</span></div>;
}

export default function LanguageManager({ languages = [], loading = false, onLanguageCreated, onLanguageUpdated, className }) {
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = root.querySelectorAll("[data-kyu-catalog-reveal], [data-kyu-catalog-row]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true" || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("kyu-catalog-revealed"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("kyu-catalog-revealed");
        entry.target.classList.remove("kyu-catalog-pending");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    nodes.forEach((node) => {
      if (node.classList.contains("kyu-catalog-revealed")) return;
      node.classList.add("kyu-catalog-pending");
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, [languages, search, filter, loading, showForm]);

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

  const activeCount = languages.filter((item) => item.isActive).length;
  const inactiveCount = languages.length - activeCount;
  const filtered = useMemo(() => languages
    .filter((item) => filter === "all" || (filter === "active" ? item.isActive : !item.isActive))
    .filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()) || String(item.id).toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name)), [languages, filter, search]);

  return (
    <section ref={rootRef} className={cn("kyu-admin-catalog kyu-admin-languages", className)}>
      <div className="kyu-catalog-metrics">
        <Metric code="01 / TOTAL" label="Languages" value={loading ? "—" : languages.length} />
        <Metric code="02 / ENABLED" label="Active" value={loading ? "—" : activeCount} />
        <Metric code="03 / DISABLED" label="Inactive" value={loading ? "—" : inactiveCount} />
      </div>

      <div className="kyu-catalog-panel">
        <header className="kyu-catalog-panel-head">
          <div className="min-w-0">
            <span className="kyu-catalog-kicker">LANGUAGE DIRECTORY</span>
            <h2>Available languages</h2>
            <p>Manage the languages that can be assigned to quiz content.</p>
          </div>
          <Button type="button" size="md" className="w-full sm:w-fit" onClick={() => setShowForm((value) => !value)}>{showForm ? "Close form" : "Add language"}</Button>
        </header>

        <div className={cn("kyu-catalog-form-wrap", showForm && "is-open")} aria-hidden={!showForm}>
          {showForm && <LanguageForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}
        </div>

        <div className="kyu-catalog-toolbar">
          <label className="kyu-catalog-search">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13.2 13.2 4 4" strokeLinecap="round" /></svg>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search languages or IDs..." aria-label="Search languages" />
          </label>
          <div className="kyu-catalog-filters" role="group" aria-label="Filter languages">
            {[["all", "All", languages.length], ["active", "Active", activeCount], ["inactive", "Inactive", inactiveCount]].map(([value, label, count]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}<span>{count}</span></button>
            ))}
          </div>
        </div>

        <div className="kyu-catalog-list-heading"><span>LANGUAGE</span><span>STATUS / ACTION</span></div>
        {loading ? <div className="flex justify-center py-10"><Spinner size="sm" color="neutral" label="Loading languages..." /></div> :
          languages.length === 0 ? <EmptyState title="No languages yet" description="Add a language to make it available in quiz creation." size="sm" /> :
          filtered.length === 0 ? <div className="kyu-catalog-no-results">No languages match this search or filter.</div> :
          <div className="kyu-catalog-rows">{filtered.map((language) => <LanguageRow key={language.id} language={language} onToggle={handleToggle} toggling={toggling} />)}</div>}
        <footer className="kyu-catalog-footer"><span>LANGUAGE RECORDS</span><strong>{filtered.length} <span>of</span> {languages.length}</strong></footer>
      </div>
    </section>
  );
}
