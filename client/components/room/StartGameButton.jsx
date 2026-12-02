import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { startGame } from "@/services/room.service";
import { useToast } from "@/hooks/useToast";
import { useSocket } from "@/hooks/useSocket";
import { SocketEvents } from "@/services/socketEvents";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";

const PLAY_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
    <path d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.344-5.891a1.5 1.5 0 0 0 0-2.538L6.3 2.84z" />
  </svg>
);

const SPINNER_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    className="h-5 w-5 animate-spin"
    aria-hidden="true"
  >
    <circle
      cx="10"
      cy="10"
      r="7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="10 34"
    />
  </svg>
);

export default function StartGameButton({
  roomId,
  playerCount,
  minPlayers = 2,
  disabled = false,
  className,
}) {
  const router = useRouter();
  const { addToast } = useToast();
  const { subscribe, send } = useSocket();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stopLoading = subscribe(SocketEvents.ROOM_ERROR, ({ message }) => {
      setLoading(false);
      addToast({
        variant: "error",
        message: message ?? "Failed to start the game. Please try again.",
      });
    });
    const handleStarting = () => setLoading(false);
    const stopStarting = subscribe(SocketEvents.GAME_STARTING, handleStarting);
    return () => {
      stopLoading();
      stopStarting();
    };
  }, [subscribe, addToast]);

  const hasEnoughPlayers = playerCount >= minPlayers;
  const isDisabled = disabled || loading || !hasEnoughPlayers;

  async function handleStart() {
    if (isDisabled) return;

    setLoading(true);
    try {
      const sent = await startGame(roomId);
      if (sent === false) {
        setLoading(false);
        addToast({ variant: "error", message: "Not connected to the room. Please reconnect and try again." });
      }
      // The lobby transitions when the server confirms game:starting.
    } catch (err) {
      setLoading(false);
      addToast({
        variant: "error",
        message: err.message ?? "Failed to start the game. Please try again.",
      });
    }
    // No finally setLoading(false) — the component unmounts when the game starts.
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={handleStart}
        disabled={isDisabled}
        aria-label={
          !hasEnoughPlayers
            ? `Need at least ${minPlayers} players to start`
            : "Start game"
        }
        className={cn(
          "flex min-h-12 items-center gap-2.5 rounded-xl px-8 py-3.5 text-sm font-semibold shadow-md transition-all",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
          isDisabled
            ? "cursor-not-allowed bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500"
            : "bg-brand-gradient text-white hover:brightness-105 active:brightness-95",
          className
        )}
      >
        <span>{loading ? SPINNER_ICON : PLAY_ICON}</span>
        {loading ? "Starting..." : "Start game"}
      </button>

      {!hasEnoughPlayers && !loading && (
        <p
          aria-live="polite"
          className="text-xs text-neutral-400 dark:text-neutral-500"
        >
          Need at least {minPlayers} {minPlayers === 1 ? "player" : "players"} to start.
        </p>
      )}
    </div>
  );
}