import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { QuizMetaForm } from "../../components/editor/QuizMetaForm";
import { QuestionList } from "../../components/editor/QuestionList";
import { QuestionEditor } from "../../components/editor/QuestionEditor";
import { EditorToolbar } from "../../components/editor/EditorToolbar";
import { PublishControls } from "../../components/editor/PublishControls";
import { DraftSaveIndicator } from "../../components/editor/DraftSaveIndicator";
import { Spinner } from "../../components/ui/Spinner";
import { getQuizById } from "../../services/quiz.service";
import { useUiStore } from "../../store";

const NEW_QUIZ_SLUG = "new";

export default function QuizEditorPage() {
  const router = useRouter();
  const { quizId } = router.query;
  const { toast } = useUiStore();

  const [quiz, setQuiz] = useState(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const isNew = quizId === NEW_QUIZ_SLUG;

  useEffect(() => {
    if (!quizId || isNew) return;

    async function load() {
      setLoading(true);
      try {
        const data = await getQuizById(quizId);
        setQuiz(data);
      } catch {
        toast.error("Could not load quiz.");
        router.replace("/create");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [quizId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <EditorToolbar
          quiz={quiz}
          isNew={isNew}
          onBack={() => router.push("/create")}
        />
        <div className="flex items-center gap-3">
          <DraftSaveIndicator />
          <PublishControls quiz={quiz} onPublished={setQuiz} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        <aside className="space-y-6">
          <QuizMetaForm
            quiz={quiz}
            isNew={isNew}
            onCreated={(created) => {
              setQuiz(created);
              router.replace(`/create/${created.id}`, undefined, {
                shallow: true,
              });
            }}
            onUpdated={setQuiz}
          />

          <QuestionList
            quizId={quiz?.id}
            selectedId={selectedQuestionId}
            onSelect={setSelectedQuestionId}
          />
        </aside>

        <main>
          <QuestionEditor
            quizId={quiz?.id}
            questionId={selectedQuestionId}
            onSaved={() => setSelectedQuestionId(null)}
          />
        </main>
      </div>
    </div>
  );
}

QuizEditorPage.layout = "main";