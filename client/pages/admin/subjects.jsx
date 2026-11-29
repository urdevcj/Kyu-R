import { useCallback, useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import SubjectManager from "../../components/admin/SubjectManager";
import { getAllSubjects } from "../../services/subject.service";
import { useUiStore } from "../../store";

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useUiStore();

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      setSubjects(await getAllSubjects());
    } catch (error) {
      toast.error(error.message ?? "Could not load subjects.");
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
      <PageHeader title="Subjects" description="Manage the subject categories available to quiz creators." />
      <SubjectManager subjects={subjects} loading={loading} onSubjectCreated={handleSubjectCreated} onSubjectToggled={handleSubjectToggled} />
    </div>
  );
}

AdminSubjectsPage.layout = "admin";
