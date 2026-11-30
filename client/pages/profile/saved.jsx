import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import SavedQuizList from "../../components/profile/SavedQuizList";
import { useProfile } from "../../hooks/useProfile";

export default function SavedPage() {
  const {
    savedQuizzes,
    savedLoading,
    savedError,
    savedLoaded,
    fetchSavedQuizzes,
    toggleSaveQuiz,
  } = useProfile();

  useEffect(() => {
    fetchSavedQuizzes();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved Quizzes"
        description="Quizzes you've bookmarked for later."
      />

      <SavedQuizList
        quizzes={savedQuizzes}
        loading={savedLoading || !savedLoaded}
        error={savedError}
        onRetry={() => void fetchSavedQuizzes()}
        onUnsave={(quizId) => toggleSaveQuiz(quizId, true)}
      />
    </div>
  );
}

SavedPage.layout = "main";