import { useState } from "react";
import { useRouter } from "next/router";
import { createRoom } from "@/services/room.service";
import useAuthStore from "@/store/authStore";
import { useToast } from "@/hooks/useToast";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

const REPLAY_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M15.312 11.424a5.5 5.5 0 0 1-9.201 2.466l-.312-.311h2.433a.75.75 0 0 0 0-1.5H3.989a.75.75 0 0 0-.75.75v4.242a.75.75 0 0 0 1.5 0v-2.43l.31.31a7 7 0 0 0 11.712-3.138.75.75 0 0 0-1.449-.39zm1.23-3.723a.75.75 0 0 0 .219-.53V2.929a.75.75 0 0 0-1.5 0V5.36l-.31-.31A7 7 0 0 0 3.239 8.188a.75.75 0 1 0 1.448.389A5.5 5.5 0 0 1 13.89 6.11l.311.31h-2.432a.75.75 0 0 0 0 1.5h4.243a.75.75 0 0 0 .53-.219z"
      clipRule="evenodd"
    />
  </svg>
);

export default function ReplayButton({
  quizId,
  gameMode,
  isPublic = true,
  playerLimit = 10,
  disabled = false,
  className,
}) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleReplay() {
    if (loading || disabled || !quizId || !user?.uid) return;

    setLoading(true);
    try {
      const { room } = await createRoom({
        mode: gameMode,
        isPublic,
        playerLimit,
        quizSource: {
          type: "manual",
          quizIds: [quizId],
        },
      });

      router.push(ROUTES.ROOM_LOBBY(room.id));
    } catch (err) {
      // The server may reject if the host already has an active room.
      addToast({
        variant: "error",
        message: err.message ?? "Couldn't create a new room. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="md"
      leftIcon={REPLAY_ICON}
      onClick={handleReplay}
      loading={loading}
      disabled={disabled || loading}
      className={cn(className)}
    >
      Play again
    </Button>
  );
}