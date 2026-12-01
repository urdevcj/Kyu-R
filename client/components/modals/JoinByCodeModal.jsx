import { useState } from "react";
import { useRouter } from "next/router";
import { getRoomByCode } from "@/services/room.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

const CODE_LENGTH = 6;

export default function JoinByCodeModal() {
  const router = useRouter();
  const { modal, closeModal } = useModal();
  const { addToast } = useToast();

  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  if (modal?.type !== "joinByCode") return null;

  function handleClose() {
    setCode("");
    setError(null);
    closeModal();
  }

  function handleChange(e) {
    const value = e.target.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, CODE_LENGTH);

    setCode(value);
    if (error) setError(null);
  }

  async function handleJoin() {
    if (code.length < CODE_LENGTH || loading) return;

    setError(null);
    setLoading(true);

    try {
      const response = await getRoomByCode(code);
      const room = response?.room;

      if (!room?.id) {
        throw new Error('Room details could not be loaded. Please try again.');
      }
      if (room.status !== 'waiting') {
        throw new Error('This room has already started.');
      }
      if (room.playerCount >= room.playerLimit) {
        throw new Error('This room is full.');
      }

      closeModal();
      router.push(ROUTES.ROOM_LOBBY(room.id));
    } catch (err) {
      // Surface specific server messages — room full, game started, not found.
      setError(err.message ?? "Invalid room code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && code.length === CODE_LENGTH) {
      handleJoin();
    }
  }

  const isReady = code.length === CODE_LENGTH;

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title="Join by code"
      description="Enter the 6-character room code to join a private session."
      size="sm"
    >
      <div className="flex flex-col gap-5">\n        <div className="h-1 w-full rounded-full bg-brand-gradient" aria-hidden="true" />
        <div className="flex flex-col gap-2">
          <input
            type="text"
            value={code}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="XXXXXX"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            aria-label="Room code"
            maxLength={CODE_LENGTH}
            className={cn(
              "h-16 w-full rounded-xl border-2 bg-white text-center font-mono text-2xl font-bold uppercase tracking-[0.3em] tabular-nums text-neutral-900 shadow-sm sm:text-3xl",
              "placeholder:text-neutral-300 placeholder:tracking-[0.3em]",
              "transition-colors focus:outline-none",
              "dark:bg-neutral-900 dark:text-neutral-50 dark:placeholder:text-neutral-700",
              error
                ? "border-error focus:border-error focus:ring-2 focus:ring-error/20"
                : isReady
                ? "border-[var(--md-sys-color-primary)] bg-[color-mix(in_srgb,var(--md-sys-color-primary-container)_24%,var(--md-sys-color-surface))] focus:border-[var(--md-sys-color-primary)] focus:ring-2 focus:ring-[var(--md-sys-color-primary)]/20"
                : "border-neutral-200 focus:border-brand focus:ring-2 focus:ring-brand/20 dark:border-neutral-700"
            )}
          />

          {error && (
            <p className="text-center text-xs text-error">{error}</p>
          )}

          <p className="text-center text-xs font-medium tabular-nums text-neutral-400 dark:text-neutral-500">
            {code.length} / {CODE_LENGTH} characters
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center sm:justify-end dark:border-neutral-800">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleJoin}
            loading={loading}
            disabled={loading || !isReady}
          >
            Join room
          </Button>
        </div>
      </div>
    </Modal>
  );
}