import { useEffect, useMemo, useRef, useState } from "react";
import { createSubject, toggleSubjectActive } from "@/services/subject.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import SubjectForm from "@/components/admin/SubjectForm";

const ADD_ICON = <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" /></svg>;

function SubjectRow({ subject, onToggle, toggling }) {
  const busy = toggling === subject.id;
  return (
    <article data-kyu-catalog-row className="kyu-catalog-row">
      <div className="kyu-catalog-row-main">
        <span className="kyu-catalog-row-symbol" aria-hidden="true">S</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{subject.name}</p>
          <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {subject.questionCount != null ? <>{subject.questionCount} {subject.questionCount === 1 ? "question" : "questions"}</> : "Subject category"}
          </p>
        </div>
      </div>
      <div className="kyu-catalog-row-actions">
        <Badge variant={subject.isActive ? "success" : "default"} style="subtle" size="sm">{subject.isActive ? "Active" : "Inactive"}</Badge>
        <Button type="button" variant="ghost" size="sm" onClick={() => onToggle(subject.id, subject.isActive)} loading={busy} disabled={busy}>
          {subject.isActive ? "Deactivate" : "Activate"}
        </Button>
      </div>
    </article>
  );
}

function Metric({ label, value, code }) {
  return <div className="kyu-catalog-metric" data-kyu-catalog-reveal><span className="kyu-catalog-metric-code">{code}</span><strong>{value}</strong><span>{label}</span></div>;
}

export default function SubjectManager({ subjects = [], loading = false, onSubjectCreated, onSubjectToggled, className }) {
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
  }, [subjects, search, filter, loading, showForm]);

  async function handleToggle(subjectId, currentlyActive) {
    setToggling(subjectId);
    try {
      const updated = await toggleSubjectActive(subjectId, !currentlyActive);
      if (!updated?.id) throw new Error("The subject update returned an invalid response.");
      onSubjectToggled(subjectId, updated.isActive);
      addToast({ variant: "info", message: currentlyActive ? "Subject deactivated. It will no longer appear in quiz creation." : "Subject activated and available to quiz creators." });
    } catch (err) {
      addToast({ variant: "error", message: err.message ?? "Failed to update subject. Please try again." });
    } finally {
      setToggling(null);
    }
  }

  async function handleCreate(name) {
    const created = await createSubject({ name });
    if (!created?.id) throw new Error("The subject could not be created. Please try again.");
    onSubjectCreated(created);
    setShowForm(false);
    addToast({ variant: "success", message: `Subject "${name}" created.` });
  }

  const activeCount = subjects.filter((item) => item.isActive).length;
  const inactiveCount = subjects.length - activeCount;
  const filtered = useMemo(() => subjects
    .filter((item) => filter === "all" || (filter === "active" ? item.isActive : !item.isActive))
    .filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name)), [subjects, filter, search]);

  return (
    <section ref={rootRef} className={cn("kyu-admin-catalog kyu-admin-subjects", className)}>
      <div className="kyu-catalog-metrics">
        <Metric code="01 / TOTAL" label="Subjects" value={loading ? "—" : subjects.length} />
        <Metric code="02 / ENABLED" label="Active" value={loading ? "—" : activeCount} />
        <Metric code="03 / DISABLED" label="Inactive" value={loading ? "—" : inactiveCount} />
      </div>

      <div className="kyu-catalog-panel">
        <header className="kyu-catalog-panel-head">
          <div className="min-w-0">
            <span className="kyu-catalog-kicker">SUBJECT REGISTRY</span>
            <h2>Subject categories</h2>
            <p>Keep the categories used by quiz creators organized and available.</p>
          </div>
          <Button type="button" variant="primary" size="md" className="w-full sm:w-fit" leftIcon={ADD_ICON} onClick={() => setShowForm((value) => !value)}>
            {showForm ? "Close form" : "Add subject"}
          </Button>
        </header>

        <div className={cn("kyu-catalog-form-wrap", showForm && "is-open")} aria-hidden={!showForm}>
          {showForm && <SubjectForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}
        </div>

        <div className="kyu-catalog-toolbar">
          <label className="kyu-catalog-search">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8" /><path d="m13.2 13.2 4 4" strokeLinecap="round" /></svg>
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search subjects..." aria-label="Search subjects" />
          </label>
          <div className="kyu-catalog-filters" role="group" aria-label="Filter subjects">
            {[["all", "All", subjects.length], ["active", "Active", activeCount], ["inactive", "Inactive", inactiveCount]].map(([value, label, count]) => (
              <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}<span>{count}</span></button>
            ))}
          </div>
        </div>

        <div className="kyu-catalog-list-heading"><span>SUBJECT</span><span>STATUS / ACTION</span></div>
        {loading ? <div className="flex justify-center py-10"><Spinner size="sm" color="neutral" label="Loading subjects..." /></div> :
          subjects.length === 0 ? <EmptyState title="No subjects yet" description="Add the first subject to allow quiz creators to categorize their content." size="sm" /> :
          filtered.length === 0 ? <div className="kyu-catalog-no-results">No subjects match this search or filter.</div> :
          <div className="kyu-catalog-rows">{filtered.map((subject) => <SubjectRow key={subject.id} subject={subject} onToggle={handleToggle} toggling={toggling} />)}</div>}
        <footer className="kyu-catalog-footer"><span>SUBJECTS</span><strong>{filtered.length} <span>of</span> {subjects.length}</strong></footer>
      </div>
    </section>
  );
}
