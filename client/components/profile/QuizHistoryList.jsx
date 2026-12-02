import { useState } from "react";
import { cn } from "@/utils/cn";
import { useUiStore } from "@/store";
import QuizHistoryItem from "@/components/profile/QuizHistoryItem";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

const HISTORY_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-10 w-10" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
  </svg>
);

const LOAD_MORE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06z" clipRule="evenodd" />
  </svg>
);

const DELETE_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 5.5h13M8 5.5V3.75h4V5.5m-6.5 0 .7 10.1a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4l.7-10.1M8.25 8.5v5.5m3.5-5.5v5.5" />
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
  onDeleteSession,
  className,
}) {
  const isEmpty = !sessions || sessions.length === 0;
  const [historyActionsOpen, setHistoryActionsOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const openModal = useUiStore((state) => state.openModal);

  const showDeveloperMenu = () => {
    if (!canManageHistory || !targetUserId || typeof onDeleteHistory !== "function") return;
    setHistoryActionsOpen(true);
  };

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
              <li key={session.id} className="kyu-profile-history-row relative">
                <QuizHistoryItem session={session} />
                {canManageHistory && typeof onDeleteSession === "function" && (
                  <div className="mt-2 flex justify-end">
                    <Button type="button" size="sm" variant="ghost" onClick={() => setSelectedSession(session)}>Manage session</Button>
                  </div>
                )}
              </li>rt { useState } from "react";
import { cn } from "@/utils/cn";
import { useUiStore } from "@/store";
import QuizHistoryItem from "@/components/profile/QuizHistoryItem";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";

const HISTORY_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-10 w-10" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" />
  </svg>
);

const LOAD_MORE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06z" clipRule="evenodd" />
  </svg>
);

const DELETE_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 5.5h13M8 5.5V3.75h4V5.5m-6.5 0 .7 10.1a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4l.7-10.1M8.25 8.5v5.5m3.5-5.5v5.5" />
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
  onDeleteSession,
  className,
}) {
  const isEmpty = !sessions || sessions.length === 0;
  const [historyActionsOpen, setHistoryActionsOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const openModal = useUiStore((state) => state.openModal);

  const showDeveloperMenu = () => {
    if (!canManageHistory || !targetUserId || typeof onDeleteHistory !== "function") return;
    setHistoryActionsOpen(true);
  };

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

