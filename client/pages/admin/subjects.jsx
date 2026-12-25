import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import SubjectManager from "../../components/admin/SubjectManager";
import Button from "../../components/ui/Button";
import { getAllSubjects } from "../../services/subject.service";
import { useUiStore } from "../../store";

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const { toast } = useUiStore();

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setSubjects(await getAllSubjects());
    } catch (error) {
      const message = error?.message ?? "Could not load subjects.";
      setLoadError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchSubjects(); }, [fetchSubjects]);

  function handleSubjectCreated(subject) {
    setSubjects((current) => [...current, subject]);
  }

  function handleSubjectToggled(subjectId, isActive) {
    setSubjects((current) => current.map((subject) => subject.id === subjectId ? { ...subject, isActive } : subject));
  }

  return (
    <div className="admin-page space-y-5">
      <PageHeader title="Subjects" description="Manage quiz subjects." />
      {loadError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)]"><p>{loadError}</p><Button type="button" size="sm" variant="secondary" onClick={fetchSubjects}>Try again</Button></div>}
      <SubjectManager subjects={subjects} loading={loading} onSubjectCreated={handleSubjectCreated} onSubjectToggled={handleSubjectToggled} />
    </div>
  );
}

AdminSubjectsPage.layout = "admin";
