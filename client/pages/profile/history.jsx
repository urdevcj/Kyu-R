import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import QuizHistoryList from "../../components/profile/QuizHistoryList";
import { useProfile } from "../../hooks/useProfile";
import { useAuthStore, useUiStore } from "../../store";
import { deleteUserGameHistory, deleteCompletedGameSession } from "../../services/admin.service";

export default function HistoryPage() {
  const { profile, history, loading, fetchProfile, fetchHistory } = useProfile();
  const { highestRole } = useAuthStore();
  const toast = useUiStore((state) => state.toast);

  useEffect(() => {
    fetchProfile();
    fetchHistory();
  }, [fetchProfile, fetchHistory]);

  const handleDeleteHistory = async () => {
    if (!profile?.id || highestRole !== "Developer") return false;
    try {
      await deleteUserGameHistory(profile.id);
      await fetchHistory();
      toast.success("Player game history deleted.");
      return true;
    } catch (error) {
      toast.error(error?.message ?? "Could not delete player game history.");
      return false;
    }
  };

  const handleDeleteSession = async (session) => {
    if (highestRole !== "Developer" || !session?.id) return false;
    try {
      await deleteCompletedGameSession(session.id);
      await fetchHistory();
      toast.success("Game session and all participant records deleted.");
      return true;
    } catch (error) {
      toast.error(error?.message ?? "Could not delete this game session.");
      return false;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quiz History"
        description="Your past quiz sessions."
      />

      <QuizHistoryList sessions={history} loading={loading} targetUserId={profile?.id} canManageHistory={highestRole === "Developer"} onDeleteHistory={handleDeleteHistory} onDeleteSession={handleDeleteSession} />
    </div>
  );
}

HistoryPage.layout = "main";