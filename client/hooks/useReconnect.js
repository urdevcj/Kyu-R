import { useEffect, useCallback, useRef } from "react";
import { useSocket } from "./useSocket";
import { useGameStore, useRoomStore, useLeaderboardStore, useUiStore } from "../store";
import { useAuthStore } from "../store";
import { SocketEvents } from "../services/socketEvents";
import { getRoomState } from "../services/room.service";
import { RECONNECT_WINDOW_MS } from "../utils/constants";

export function useReconnect(roomId) {
  const { subscribe, send } = useSocket();
  const { startQuestion, setMyScore } = useGameStore();
  const { setPlayers, markPlayerDisconnected } = useRoomStore();
  const { setRankings } = useLeaderboardStore();
  const { user } = useAuthStore();
  const { toast } = useUiStore();
  const reconnectTimer = useRef(null);

  useEffect(() => {
    if (!roomId) return;

    const cleanups = [
      subscribe(SocketEvents.RECONNECT_STATE, (data) => {
        const {
          question,
          questionIndex,
          totalQuestions,
          startTime,
          duration,
          myScore,
          rankings,
          players,
        } = data;

        if (question) {
          startQuestion(question, questionIndex, totalQuestions, startTime, duration);
        }

        setMyScore(myScore ?? 0);
        setRankings(rankings ?? []);
        setPlayers(players ?? []);

        toast.info("Reconnected. Resuming session.");
      }),
    ];

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [roomId]);

  const attemptReconnect = useCallback(async () => {
    if (!roomId || !user) return;

    try {
      const state = await getRoomState(roomId);
      if (!state) return;

      send(SocketEvents.RECONNECT_ATTEMPT, { roomId });
    } catch {
      toast.error("Could not reconnect. The session may have ended.");
    }
  }, [roomId, user, send]);

  const scheduleReconnect = useCallback(() => {
    clearTimeout(reconnectTimer.current);
    reconnectTimer.current = setTimeout(() => {
      attemptReconnect();
    }, 1000);
  }, [attemptReconnect]);

  useEffect(() => {
    return () => clearTimeout(reconnectTimer.current);
  }, []);

  return { attemptReconnect, scheduleReconnect };
}