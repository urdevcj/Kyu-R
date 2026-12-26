import { useMemo, useState } from "react";
import KyuIcon from "@/components/icons";
import { createSubject, toggleSubjectActive } from "@/services/subject.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import SubjectForm from "@/components/admin/SubjectForm";

const ADD_ICON = <KyuIcon name="add" className="size-4" />;

function Metric({ label, value, icon, tone = "violet" }) {
  return (
    <div className={cn("kyu-subject-metric", `is-${tone}`)}>
      <span className="kyu-subject-metric-icon" aria-hidden="true"><KyuIcon name={icon} className="size-4" /></span>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function SubjectRow({ subject, onToggle, toggling }) {
  const busy = toggling === subject.id;
  const active = Boolean(subject.isActive);

  return (
    <article className="kyu-subject-row">
      <div className="kyu-subject-row-main">
        <span className="kyu-subject-row-icon" aria-hidden="true"><KyuIcon name="book" className="size-5" /></span>
        <div className="min-w-0 flex-1">
          <h3 className="kyu-subject-row-title">{subject.name}</h3>
          <p className="kyu-subject-row-meta">
            {subject.questionCount != null
              ? <>{subject.questionCount} {subject.questionCount === 1 ? "question" : "questions"}</>
              : "Subject category"}
          </p>
        </div>
      </div>
      <div className="kyu-subject-row-actions">
        <Badge variant={active ? "brand" : "default"} style="subtle" size="sm">{active ? "Active" : "Inactive"}</Badge>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onToggle(subject.id, active)}
          loading={busy}
          disabled={busy}
          aria-label={`${active ? "Deactivate" : "Activate"} ${subject.name}`}
        >
          {active ? "Deactivate" : "Activate"}
        </Button>
      </div>
    </article>
  );
}

export default function SubjectManager({ subjects = [], loading = false, onSubjectCreated, onSubjectToggled, className }) {
  const { addToast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const activeCount = subjects.filter((item) => item.isActive).length;
  const inactiveCount = subjects.length - activeCount;
  const filtered = useMemo(() => subjects
    .filter((item) => filter === "all" || (filter === "active" ? item.isActive : !item.isActive))
    .filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name)), [subjects, filter, search]);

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

  return (
    <section className={cn("kyu-admin-catalog kyu-admin-subjects", className)}>
      <div className="kyu-subject-metrics" aria-label="Subject totals">
        <Metric icon="book" label="Total subjects" value={loading ? "—" : subjects.length} />
        <Metric icon="checkCircle" label="Active" value={loading ? "—" : activeCount} tone="active" />
        <Metric icon="archive" label="Inactive" value={loading ? "—" : inactiveCount} tone="neutral" />
      </div>

      <div className="kyu-subject-panel">
        <header className="kyu-subject-panel-head">
          <div className="min-w-0">
            <h2>Subject categories</h2>
            <p>Manage the subjects available to quiz creators.</p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            className="w-full sm:w-fit"
            leftIcon={ADD_ICON}
            onClick={() => setShowForm((value) => !value)}
            aria-expanded={showForm}
            aria-controls="kyu-subject-create-form"
          >
            {showForm ? "Close form" : "Add subject"}
          </Button>
        </header>

        <div id="kyu-subject-create-form" className={cn("kyu-subject-form-wrap", showForm && "is-open")} hidden={!showForm}>
          {showForm && <SubjectForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />}
        </div>

        <div className="kyu-subject-toolbar">
          <label className="kyu-subject-search">
            <KyuIcon name="search" className="size-4" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search subjects"
              aria-label="Search subjects"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear search">
                <KyuIcon name="close" className="size-4" />
              </button>
            )}
          </label>
          <div className="kyu-subject-filters" role="group" aria-label="Filter subjects">
            {[
              { value: "all", label: "All", count: subjects.length },
              { value: "active", label: "Active", count: activeCount },
              { value: "inactive", label: "Inactive", count: inactiveCount },
            ].map((item) => (
              <button
                key={item.value}
                type="button"
                className={filter === item.value ? "is-active" : ""}
                aria-pressed={filter === item.value}
                onClick={() => setFilter(item.value)}
              >
                <span>{item.label}</span>
                <span className="kyu-subject-filter-count">{item.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="kyu-subject-list-heading">
          <span>Subject</span>
          <span>Status and actions</span>
        </div>

        {loading ? (
          <div className="kyu-subject-loading" role="status">
            <Spinner size="sm" color="neutral" label="Loading subjects..." />
          </div>
        ) : subjects.length === 0 ? (
          <EmptyState title="No subjects yet" description="Add a subject to let quiz creators categorize their content." size="sm" />
        ) : filtered.length === 0 ? (
          <div className="kyu-subject-no-results">
            <span className="kyu-subject-no-results-icon" aria-hidden="true"><KyuIcon name="search" className="size-5" /></span>
            <p>No subjects found</p>
            <span>Try another search or status filter.</span>
            {(search || filter !== "all") && <Button type="button" variant="ghost" size="sm" onClick={() => { setSearch(""); setFilter("all"); }}>Clear filters</Button>}
          </div>
        ) : (
          <div className="kyu-subject-rows" aria-live="polite">
            {filtered.map((subject) => (
              <SubjectRow key={subject.id} subject={subject} onToggle={handleToggle} toggling={toggling} />
            ))}
          </div>
        )}

        <footer className="kyu-subject-footer" aria-live="polite">
          <span>Showing subjects</span>
          <strong>{loading ? "—" : filtered.length} <span>of</span> {loading ? "—" : subjects.length}</strong>
        </footer>
      </div>
    </section>
  );
}
