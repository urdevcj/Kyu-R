import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { SubjectManager } from "../../components/admin/SubjectManager";
import { SubjectForm } from "../../components/admin/SubjectForm";
import {
  getAllSubjects,
  createSubject,
  updateSubject,
  deactivateSubject,
  reactivateSubject,
} from "../../services/subject.service";
import { useUiStore } from "../../store";

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const { toast } = useUiStore();

  useEffect(() => {
    fetchSubjects();
  }, []);

  async function fetchSubjects() {
    setLoading(true);
    try {
      const data = await getAllSubjects();
      setSubjects(data);
    } catch {
      toast.error("Could not load subjects.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(data) {
    try {
      const created = await createSubject(data);
      setSubjects((prev) => [...prev, created]);
      setCreating(false);
      toast.success("Subject created.");
    } catch (err) {
      toast.error(err.message ?? "Could not create subject.");
    }
  }

  async function handleUpdate(subjectId, data) {
    try {
      const updated = await updateSubject(subjectId, data);
      setSubjects((prev) =>
        prev.map((s) => (s.id === subjectId ? updated : s))
      );
      toast.success("Subject updated.");
    } catch (err) {
      toast.error(err.message ?? "Could not update subject.");
    }
  }

  async function handleDeactivate(subjectId) {
    try {
      await deactivateSubject(subjectId);
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === subjectId ? { ...s, is_active: false } : s
        )
      );
      toast.success("Subject deactivated.");
    } catch {
      toast.error("Could not deactivate subject.");
    }
  }

  async function handleReactivate(subjectId) {
    try {
      await reactivateSubject(subjectId);
      setSubjects((prev) =>
        prev.map((s) =>
          s.id === subjectId ? { ...s, is_active: true } : s
        )
      );
      toast.success("Subject reactivated.");
    } catch {
      toast.error("Could not reactivate subject.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subjects"
        description="Manage the subject categories available to quiz creators."
        actions={
          <button
            onClick={() => setCreating(true)}
            className="px-5 py-2.5 rounded-[var(--radius-btn)] bg-[var(--color-brand)] text-white text-sm font-semibold hover:bg-[var(--color-brand-hover)] transition-colors touch-target"
          >
            New Subject
          </button>
        }
      />

      {creating && (
        <SubjectForm
          onSave={handleCreate}
          onCancel={() => setCreating(false)}
        />
      )}

      <SubjectManager
        subjects={subjects}
        loading={loading}
        onUpdate={handleUpdate}
        onDeactivate={handleDeactivate}
        onReactivate={handleReactivate}
      />
    </div>
  );
}

AdminSubjectsPage.layout = "admin";