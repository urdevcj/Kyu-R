import { useState } from "react";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";
import { useUiStore } from "@/store";
import QuizHistoryItem from "@/components/profile/QuizHistoryItem";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

const HISTORY_ICON = <KyuIcon name="clock" className="h-10 w-10" />;

const LOAD_MORE_ICON = <KyuIcon name="chevronDown" className="h-4 w-4" />;

const DELETE_ICON = <KyuIcon name="trash" className="h-4 w-4 shrink-0" />;

export default function QuizHistoryList({
  sessions,
  loading = false,
  error = null,
  onRetry,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  targetUserId,
  canManageHistory = false,
  onDeleteHistory,
  onDeleteSession,
  className,
}) {
  const isEmpty = !sessions || sessions.length === 0;
  const [historyActionsOpen, setHistoryActionsOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const openModal = useUiStore((state) => state.openModal);

  const canDeleteAllHistory = canManageHistory && Boolean(targetUserId) && typeof onDeleteHistory === "function";
  const canDeleteSessions = canManageHistory && typeof onDeleteSession === "function";
  const errorNotice = (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/30 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)]" role="alert">
      <p>{error}</p>
      {typeof onRetry === "function" && (
        <Button type="button" size="sm" variant="secondary" onClick={() => onRetry()}>
          Try again
        </Button>
      )}
    </div>
  );

  const handleDeleteHistory = () => {
    setHistoryActionsOpen(false);
    openModal("confirm", {
      title: "Delete player's game history?",
      description: "This removes every quiz-history entry for this player. It does not delete the underlying game sessions or other players' records.",
      confirmLabel: "Delete history",
      confirmVariant: "destructive",
      onConfirm: async () => {
        const deleted = await onDeleteHistory();
        if (deleted) useUiStore.getState().closeModal();
      },
    });
  };

  const handleDeleteSession = (session) => {
    setSelectedSession(null);
    openModal("confirm", {
      title: "Delete this game session?",
      description: `This permanently deletes “${session.quizTitle ?? "Unknown quiz"}” and its complete session record, including every participant's results, answers, question order, quiz-history entry, and related performance totals. All players in this session will lose this game from their records.`,
      confirmLabel: "Delete game session",
      confirmVariant: "destructive",
      onConfirm: async () => {
        const deleted = await onDeleteSession(session);
        if (deleted) useUiStore.getState().closeModal();
      },
    });
  };

  return (
    <div className={cn("kyu-profile-history flex flex-col gap-4", className)}>
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true">
            <KyuIcon name="clock" className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold tracking-tight text-[var(--md-sys-color-on-surface)]">Quiz history</h2>
            <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">Completed quiz sessions</p>
          </div>
        </div>
        {canDeleteAllHistory && (
          <Button type="button" size="sm" variant="secondary" className="ml-auto" onClick={() => setHistoryActionsOpen(true)} leftIcon={<KyuIcon name="settings" className="size-4" />}>
            Manage
          </Button>
        )}
      </div>

      {loading ? (
        <div className="kyu-profile-history-state flex items-center justify-center py-12">
          <Spinner size="md" color="neutral" label="Loading history..." />
        </div>
      ) : isEmpty ? (
        error ? errorNotice : <EmptyState icon={HISTORY_ICON} title="No quiz history yet" description="Play your first quiz to see your sessions here." size="md" />
      ) : (
        <div className="kyu-profile-history-results flex flex-col gap-2">
          {error && errorNotice}
          <ul role="list" className="kyu-profile-history-list flex flex-col gap-3">
            {sessions.map((session) => (
              <li key={session.id} className="kyu-profile-history-row">
                <QuizHistoryItem session={session} />
                {canDeleteSessions && (
                  <div className="mt-2 flex justify-end">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedSession(session)}>
                      Manage session
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button type="button" variant="ghost" size="sm" leftIcon={LOAD_MORE_ICON} onClick={onLoadMore} loading={loadingMore} disabled={loadingMore}>
                Load more
              </Button>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={historyActionsOpen} onClose={() => setHistoryActionsOpen(false)} title="Game history actions" description="Choose what you want to manage." size="sm">
        <div className="flex flex-col gap-2">
          <Button type="button" variant="destructive-ghost" leftIcon={DELETE_ICON} onClick={handleDeleteHistory}>Delete player's game history</Button>
          <Button type="button" variant="ghost" onClick={() => setHistoryActionsOpen(false)}>Cancel</Button>
        </div>
      </Modal>

      <Modal isOpen={Boolean(selectedSession)} onClose={() => setSelectedSession(null)} title="Game session actions" description={selectedSession?.quizTitle ?? "Choose an action for this session."} size="sm">
        <div className="flex flex-col gap-2">
          <Button type="button" variant="destructive-ghost" leftIcon={DELETE_ICON} onClick={() => handleDeleteSession(selectedSession)}>Delete game session</Button>
          <Button type="button" variant="ghost" onClick={() => setSelectedSession(null)}>Cancel</Button>
        </div>
      </Modal>
    </div>
  );
}
