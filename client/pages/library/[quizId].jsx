import { useEffect } from "react";
import { useRouter } from "next/router";
import { QuizDetail } from "../../components/quiz/QuizDetail";
import { useQuizLibrary } from "../../hooks/useQuizLibrary";
import { useProfile } from "../../hooks/useProfile";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";

export default function QuizDetailPage() {
  const router = useRouter();
  const { quizId } = router.query;
  const { selectedQuiz, loading, fetchQuizDetail } = useQuizLibrary();
  const { toggleSaveQuiz, isSavedQuiz } = useProfile();

  useEffect(() => {
    if (!quizId) return;
    fetchQuizDetail(quizId);
  }, [quizId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!selectedQuiz) {
    return (
      <EmptyState
        title="Quiz not found"
        description="This quiz may have been removed or is no longer available."
        action={{ label: "Back to Library", href: "/library" }}
      />
    );
  }

  return (
    <QuizDetail
      quiz={selectedQuiz}
      onSave={toggleSaveQuiz}
      onCheckSaved={isSavedQuiz}
    />
  );
}

QuizDetailPage.layout = "main";