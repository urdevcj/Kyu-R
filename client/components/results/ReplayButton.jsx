import { useState } from "react";
import KyuIcon from "@/components/icons";
import { useRouter } from "next/router";
import { createRoom } from "@/services/room.service";
import useAuthStore from "@/store/authStore";
import { useToast } from "@/hooks/useToast";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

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
      leftIcon={<KyuIcon name="replay" className="h-4 w-4" />}
      onClick={handleReplay}
      loading={loading}
      disabled={disabled || loading}
      className={cn(className)}
    >
      Play again
    </Button>
  );
}