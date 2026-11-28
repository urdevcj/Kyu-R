import { useCallback } from "react";
import { useSocket } from "./useSocket";
import { useGameStore, useRoomStore } from "../store";
import { GAME_MODES } from "../utils/constants";
import { SocketEvents } from "../services/socketEvents";

export function useAnswer(roomId) {
  const { send } = useSocket();
  const { submitAnswer, isAnswerSubmitted, currentQuestion } = useGameStore();
  const { mode } = useRoomStore();

  const submit = useCallback(
    (choiceId) => {
      if (isAnswerSubmitted()) return;

      submitAnswer(choiceId);

      send(mode === GAME_MODES.NORMAL ? SocketEvents.NORMAL_SUBMIT_ANSWER : SocketEvents.SUBMIT_ANSWER, {
        roomId,
        questionId: currentQuestion?.id,
        choiceId,
      });
    },
    [roomId, currentQuestion?.id, mode, isAnswerSubmitted, submitAnswer, send]
  );

  return { submit, isAnswerSubmitted: isAnswerSubmitted() };
}