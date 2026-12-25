import { useEffect } from "react";
import { KyuIcon } from "../../components/icons";
import QuizHistoryList from "../../components/profile/QuizHistoryList";
import { useProfile } from "../../hooks/useProfile";
import { useAuthStore, useUiStore } from "../../store";
import { deleteUserGameHistory, deleteCompletedGameSession } from "../../services/admin.service";

export default function HistoryPage() {
  const { profile, history, historyError, loading, fetchProfile, fetchHistory } = useProfile();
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
    <main className="kyu-profile-history-motion mx-auto w-full max-w-5xl space-y-5 pb-8">
      <header className="flex flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-[0.625rem] font-bold uppercase tracking-[0.15em] text-[var(--md-sys-color-primary)]">
            <KyuIcon name="clock" className="size-4" /> Your learning activity
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">Quiz History</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Review your past quiz sessions and recorded activity.</p>
        </div>
        {!loading && !historyError && (
          <span className="inline-flex min-h-9 items-center gap-2 self-start rounded-full bg-[var(--md-sys-color-surface-container)] px-3 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] sm:self-auto">
            <KyuIcon name="checkAll" className="size-4" /> {history.length} {history.length === 1 ? "session shown" : "sessions shown"}
          </span>
        )}
      </header>

      <section aria-label="Quiz history" className="overflow-hidden rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-[var(--md-sys-elevation-level1)] sm:p-5">
        <QuizHistoryList sessions={history} loading={loading} error={historyError} onRetry={fetchHistory} targetUserId={profile?.id} canManageHistory={highestRole === "Developer"} onDeleteHistory={handleDeleteHistory} onDeleteSession={handleDeleteSession} />
      </section>
    </main>
  );
}

HistoryPage.layout = "main";