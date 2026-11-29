import { useEffect } from "react";
import { useRouter } from "next/router";
import PageHeader from "../../components/layout/PageHeader";
import QuizGrid from "../../components/quiz/QuizGrid";
import QuizOwnerActions from "../../components/quiz/QuizOwnerActions";
import { getMyQuizzes } from "../../services/quiz.service";
import { useState } from "react";
import { ROUTES } from "../../utils/constants";
import { useUiStore } from "../../store";

export default function CreateIndexPage() {
  const router = useRouter();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getMyQuizzes();
        setQuizzes(data);
      } catch {
        toast.error("Could not load your quizzes.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [toast]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Quizzes"
        description="Create and manage your quiz content."
        actions={
          <button
            onClick={() => router.push(ROUTES.CREATE + "/new")}
            className="px-5 py-2.5 rounded-[var(--radius-btn)] bg-[var(--md-sys-color-primary)] text-white text-sm font-semibold hover:bg-[var(--md-sys-color-primary)] transition-colors touch-target"
          >
            New Quiz
          </button>
        }
      />

      <QuizGrid
        quizzes={quizzes}
        loading={loading}
        showSave={false}
        emptyVariant="owned"
        emptyMessage="You haven't created any quizzes yet."
        renderActions={(quiz) => (
          <QuizOwnerActions
            quiz={quiz}
            onDeleted={() =>
              setQuizzes((prev) => prev.filter((q) => q.id !== quiz.id))
            }
            onStatusChange={(updated) =>
              setQuizzes((prev) =>
                prev.map((q) => (q.id === updated.id ? { ...q, ...updated } : q))
              )
            }
          />
        )}
      />
    </div>
  );
}

CreateIndexPage.layout = "main";