import { useState } from "react";
import KyuIcon from "@/components/icons";
import { kickPlayer } from "@/services/room.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { cn } from "@/utils/cn";

const KICK_ICON = <KyuIcon name="userRemove" className="h-4 w-4" />;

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