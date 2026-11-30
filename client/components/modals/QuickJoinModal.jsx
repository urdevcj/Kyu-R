import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { findAvailableRoom } from "@/services/room.service";
import { useModal } from "@/hooks/useModal";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Selection from "@/components/ui/Selection";

const SUBJECT_ALL = "";

const SEARCHING_MESSAGES = [
  "Looking for an open room...",
  "Checking available sessions...",
  "Almost there...",
];

export default function QuickJoinModal({ subjects }) {
  const router = useRouter();
  const { modal, closeModal } = useModal();

  const [subjectFilter, setSubjectFilter] = useState(SUBJECT_ALL);
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState(SEARCHING_MESSAGES[0]);
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [accessDenied, setAccessDenied] = useState(null);
  const [messageTimer, setMessageTimer] = useState(null);

  if (modal?.type !== "quickJoin") return null;

  const subjectOptions = [
    { value: SUBJECT_ALL, label: "Any subject" },
    ...(subjects ?? []).map((s) => ({
      value: String(s.id),
      label: s.name,
    })),
  ];

  function cycleMessages() {
    let index = 1;
    const timer = setInterval(() => {
      setSearchMessage(SEARCHING_MESSAGES[index % SEARCHING_MESSAGES.length]);
      index += 1;
    }, 1500);
    setMessageTimer(timer);
    return timer;
  }

  async function handleSearch() {
    setSearching(true);
    setResult(null);
    setNotFound(false);
    setAccessDenied(null);
    setSearchMessage(SEARCHING_MESSAGES[0]);

    const timer = cycleMessages();

    try {
      const room = await findAvailableRoom({
        subjectId: subjectFilter || null,
      });

      clearInterval(timer);
      setMessageTimer(null);

      if (room) {
        setResult(room);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      clearInterval(timer);
      setMessageTimer(null);
      if (error?.code === "FINAL_DEFENSE_RESTRICTED" || error?.status === 403) {
        setAccessDenied(error.message || "Quick Join is unavailable during Final Defense Mode. Contact an administrator if you need testing access.");
      } else {
        setNotFound(true);
      }
    } finally {
      setSearching(false);
    }
  }

  function handleJoin() {
    if (!result) return;
    closeModal();
    router.push(ROUTES.ROOM_LOBBY(result.id));
  }

  function handleClose() {
    clearInterval(messageTimer);
    setSubjectFilter(SUBJECT_ALL);
    setSearching(false);
    setResult(null);
    setNotFound(false);
    setAccessDenied(null);
    setSearchMessage(SEARCHING_MESSAGES[0]);
    closeModal();
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title="Quick Join"
      description="Find an available public room and jump straight in."
      size="sm"
    >
      <div className="flex flex-col gap-5">
        <div className="h-1 w-full rounded-full bg-brand-gradient" aria-hidden="true" />
        {/* Subject filter */}
        {!searching && !result && (
          <Selection
            id="quickjoin-subject"
            label="Subject preference"
            value={subjectFilter}
            onChange={(value) => setSubjectFilter(value ?? SUBJECT_ALL)}
            options={subjectOptions.filter((option) => option.value !== "")}
            placeholder="Any subject"
            hint="Optional. Leave as 'Any subject' to match any available room."
            searchable
            fullWidth
          />
        )}

        {/* Searching state */}
        {searching && (
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-bounce rounded-full bg-pink-500 [animation-delay:-0.3s]" aria-hidden="true" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-fuchsia-500 [animation-delay:-0.15s]" aria-hidden="true" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-500" aria-hidden="true" />
            </div>
            <p
              aria-live="polite"
              className="text-sm text-neutral-500 dark:text-neutral-400 transition-all"
            >
              {searchMessage}
            </p>
          </div>
        )}

        {/* Room found */}
        {result && !searching && (
          <div className="flex flex-col gap-3 rounded-xl border border-correct/30 bg-correct/5 p-4 shadow-sm dark:border-correct/20 dark:bg-correct/10">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold uppercase tracking-wide text-correct dark:text-correct/90">
                Room found
              </span>
              <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
                {result.quizTitle ?? "Quiz session"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 dark:text-neutral-400">
              {result.playerCount != null && result.playerLimit != null && (
                <span>
                  {result.playerCount} / {result.playerLimit} players
                </span>
              )}
              {result.gameMode && (
                <span className="capitalize">{result.gameMode} mode</span>
              )}
            </div>
          </div>
        )}

        {accessDenied && !searching && (
          <div role="alert" aria-live="assertive" className="rounded-xl border border-[var(--md-sys-color-error)]/30 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)]">
            <p className="font-semibold">Multiplayer access restricted</p>
            <p className="mt-1 leading-relaxed">{accessDenied}</p>
          </div>
        )}

        {/* Not found */}
        {notFound && !searching && !accessDenied && (
          <div className="flex flex-col items-center gap-2 py-2 text-center">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              No available rooms found.
            </p>
            <p className="text-xs text-neutral-400 dark:text-neutral-500">
              Try a different subject or check back shortly.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center sm:justify-end dark:border-neutral-800">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={searching}
          >
            Cancel
          </Button>

          {result ? (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleJoin}
            >
              Join room
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={handleSearch}
              loading={searching}
              disabled={searching || Boolean(accessDenied)}
            >
              {notFound ? "Try again" : "Find a room"}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}