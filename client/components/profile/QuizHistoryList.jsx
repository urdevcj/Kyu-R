import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { useUiStore } from "@/store";
import QuizHistoryItem from "@/components/profile/QuizHistoryItem";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";

const HISTORY_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
    />
  </svg>
);

const LOAD_MORE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06z"
      clipRule="evenodd"
    />
  </svg>
);

export default function QuizHistoryList({
  sessions,
  loading = false,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  targetUserId,
  canManageHistory = false,
  onDeleteHistory,
  className,
}) {
  const isEmpty = !sessions || sessions.length === 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const pressTimer = useRef(null);
  const openModal = useUiStore((state) => state.openModal);

  const clearPressTimer = () => {
    if (pressTimer.current) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  useEffect(() => clearPressTimer, []);

  const showDeveloperMenu = () => {
    if (!canManageHistory || !targetUserId || typeof onDeleteHistory !== "function") return;
    setMenuOpen(true);
  };

  const handleLongPressStart = (event) => {
    if (!canManageHistory || !targetUserId) return;
    if (event.pointerType === "touch") event.preventDefault();
    clearPressTimer();
    pressTimer.current = window.setTimeout(showDeveloperMenu, 550);
  };

  const handleDeleteHistory = () => {
    setMenuOpen(false);
    openModal("confirm", {
      title: "Delete player's game history?",
      description: "This permanently removes every quiz-history entry for this player, including your own history if you are viewing your account. Game sessions and other players' records will remain unchanged.",
      confirmLabel: "Delete history",
      confirmVariant: "destructive",
      onConfirm: async () => {
        const deleted = await onDeleteHistory();
        if (deleted) useUiStore.getState().closeModal();
      },
    });
  };

  return (
    <div className={cn("kyu-profile-history flex flex-col gap-4", className)}>
      <div className="relative flex min-h-8 items-center">
        <span
          className="touch-none select-none text-sm font-semibold text-[var(--color-text)]"
          onPointerDown={handleLongPressStart}
          onPointerUp={clearPressTimer}
          onPointerLeave={clearPressTimer}
          onPointerCancel={clearPressTimer}
          onContextMenu={(event) => {
            if (!canManageHistory) return;
            event.preventDefault();
            clearPressTimer();
            showDeveloperMenu();
          }}
        >
          Quiz history
        </span>
        {menuOpen && (
          <>
            <button
              type="button"
              aria-label="Close history actions"
              className="fixed inset-0 z-[60] cursor-default"
              onClick={() => setMenuOpen(false)}
            />
            <div role="menu" className="absolute left-0 top-full z-[61] mt-2 w-60 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-1.5 shadow-xl">
              <button
                type="button"
                role="menuitem"
                onClick={handleDeleteHistory}
                className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-[var(--md-sys-color-error)] transition-colors hover:bg-[var(--md-sys-color-error-container)]/50"
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4 shrink-0" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 5.5h13M8 5.5V3.75h4V5.5m-6.5 0 .7 10.1a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4l.7-10.1M8.25 8.5v5.5m3.5-5.5v5.5" />
                </svg>
                Delete player's game history
              </button>
            </div>
          </>
        )}
      </div>

      {loading ? (
        <div className="kyu-profile-history-state flex items-center justify-center py-12">
          <Spinner size="md" color="neutral" label="Loading history..." />
        </div>
      ) : isEmpty ? (
        <EmptyState
          icon={HISTORY_ICON}
          title="No quiz history yet"
          description="Play your first quiz to see your sessions here."
          size="md"
        />
      ) : (
        <div className="kyu-profile-history-results flex flex-col gap-2">
          <ul role="list" className="kyu-profile-history-list flex flex-col gap-2">
            {sessions.map((session) => (
              <li key={session.id} className="kyu-profile-history-row">
                <QuizHistoryItem session={session} />
              </li>
            ))}
          </ul>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={LOAD_MORE_ICON}
                onClick={onLoadMore}
                loading={loadingMore}
                disabled={loadingMore}
              >
                Load more
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}