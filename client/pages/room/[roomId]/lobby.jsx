import { useEffect } from "react";
import { useRouter } from "next/router";
import RoomCodeDisplay from "../../../components/room/RoomCodeDisplay";
import PlayerList from "../../../components/room/PlayerList";
import StartGameButton from "../../../components/room/StartGameButton";
import RoomSettingsPanel from "../../../components/room/RoomSettingsPanel";
import GameModeSelector from "../../../components/room/GameModeSelector";
import Spinner from "../../../components/ui/Spinner";
import { useRoom } from "../../../hooks/useRoom";
import { useSocket } from "../../../hooks/useSocket";
import { useGame } from "../../../hooks/useGame";
import { useRoomStore, useGameStore, useAuthStore } from "../../../store";
import { GAME_PHASE } from "../../../utils/constants";

export default function LobbyPage() {
  const router = useRouter();
  const { roomId } = router.query;

  const { joinRoom } = useRoom(roomId);
  const { send } = useSocket();
  useGame(roomId);

  useEffect(() => {
    if (roomId) joinRoom();
  }, [roomId, joinRoom]);

  const {
    roomCode,
    players,
    isHost,
    quiz,
    mode,
    visibility,
    playerLimit,
    host,
  } = useRoomStore();
  const { phase } = useGameStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (phase === GAME_PHASE.STARTING || phase === GAME_PHASE.QUESTION) {
      router.replace(`/room/${roomId}/game`);
    }
  }, [phase, roomId, router]);

  if (!roomCode) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="text-center space-y-1">
        <h1 className="font-display font-bold text-2xl text-[var(--color-text)]">
          Waiting for players
        </h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          Share the room code to invite others.
        </p>
      </div>

      <RoomCodeDisplay code={roomCode} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <RoomSettingsPanel
          room={{
            gameMode: mode,
            isPublic: visibility === "public",
            playerLimit,
            questionCount: quiz?.questionCount,
            quizTitle: quiz?.title,
          }}
        />
        <PlayerList
          players={players}
          hostId={host?.userId}
          currentUserId={user?.uid}
          playerLimit={playerLimit}
        />
      </div>

      {isHost && (
        <div className="space-y-3">
          <GameModeSelector
            value={mode}
            onChange={(nextMode) => send("lobby:update_settings", { mode: nextMode })}
            disabled={!isHost}
          />
          <StartGameButton
            roomId={roomId}
            playerCount={players.length}
            minPlayers={1}
          />
        </div>
      )}
    </div>
  );
}

LobbyPage.layout = "none";
