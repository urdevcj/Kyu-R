import { useCallback } from "react";
import { useSocket } from "./useSocket";
import { useGameStore, useRoomStore } from "../store";
import { GAME_MODES } from "../utils/constants";
import { SocketEvents } from "../services/socketEvents";

export function useAnswer(roomId) {
  const { send, getSocketInstance } = useSocket();
  const { submitAnswer, isAnswerSubmitted, currentQuestion } = useGameStore();
  const { mode } = useRoomStore();

  const submit = useCallback(
    (choiceId) => {
      if (isAnswerSubmitted() || !currentQuestion?.id || !getSocketInstance()?.connected) return;

      const sent = send(
        mode === GAME_MODES.NORMAL ? SocketEvents.NORMAL_SUBMIT_ANSWER : SocketEvents.SUBMIT_ANSWER,
        {
          roomId,
          questionId: currentQuestion.id,
          choiceId,
        }
      );

      if (sent) submitAnswer(choiceId);
    },
    [roomId, currentQuestion?.id, mode, isAnswerSubmitted, submitAnswer, send, getSocketInstance]
  );

  return { submit, isAnswerSubmitted: isAnswerSubmitted() };
}