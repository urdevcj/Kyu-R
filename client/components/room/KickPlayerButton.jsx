import { useState } from "react";
import { kickPlayer } from "@/services/room.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { cn } from "@/utils/cn";

const KICK_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM2.615 16.428a1.224 1.224 0 0 1-.569-1.175 6.002 6.002 0 0 1 11.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 0 1 8 18a9.953 9.953 0 0 1-5.385-1.572zM13.5 10.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm-1.5 3.5a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75z" />
  </svg>
);

export default function KickPlayerButton({
  roomId,
  playerId,
  playerName,
  disabled = false,
  className,
}) {
  const { addToast } = useToast();
  const { openModal, closeModal } = useModal();
  const [loading, setLoading] = useState(false);

  function handleKickRequest() {
    openModal("confirm", {
      title: "Remove player",
      description: `Remove ${playerName ?? "this player"} from the room? They will not be able to rejoin.`,
      confirmLabel: "Remove",
      confirmVariant: "destructive",
      onConfirm: async () => {
        setLoading(true);
        try {
          await kickPlayer(roomId, playerId);
          closeModal();
          addToast({
            variant: "info",
            message: `${playerName ?? "Player"} has been removed from the room.`,
          });
        } catch (err) {
          closeModal();
          addToast({
            variant: "error",
            message: err.message ?? "Failed to remove player. Please try again.",
          });
        } finally {
          setLoading(false);
        }
      },
    });
  }

  return (
    <button
      type="button"
      onClick={handleKickRequest}
      disabled={disabled || loading}
      aria-label={`Remove ${playerName ?? "player"} from room`}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
        "text-neutral-400 hover:bg-error/10 hover:text-error",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
        "dark:text-neutral-500 dark:hover:bg-error/10 dark:hover:text-error",
        (disabled || loading) && "cursor-not-allowed opacity-40",
        className
      )}
    >
      {KICK_ICON}
    </button>
  );
}