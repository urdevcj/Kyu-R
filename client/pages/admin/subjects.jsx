import { useCallback, useEffect, useState } from "react";
import { KyuIcon } from "../../components/icons";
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
    <main className="admin-page kyu-admin-subjects-page space-y-5 sm:space-y-6">
      <header className="kyu-subject-page-header">
        <div className="kyu-subject-page-icon" aria-hidden="true"><KyuIcon name="book" className="size-6" /></div>
        <div className="min-w-0">
          <p className="kyu-subject-page-eyebrow">ADMIN / CATALOG</p>
          <h1>Subjects</h1>
          <p>Organize the categories used across quizzes.</p>
        </div>
      </header>
      {loadError && (
        <div role="alert" className="kyu-subject-error">
          <span className="kyu-subject-error-icon" aria-hidden="true"><KyuIcon name="alertCircle" className="size-5" /></span>
          <p>{loadError}</p>
          <Button type="button" size="sm" variant="secondary" onClick={fetchSubjects}>Try again</Button>
        </div>
      )}
      <SubjectManager subjects={subjects} loading={loading} onSubjectCreated={handleSubjectCreated} onSubjectToggled={handleSubjectToggled} />
    </main>
  );
}

AdminSubjectsPage.layout = "admin";
