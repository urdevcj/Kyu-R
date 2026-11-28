import { useCallback } from "react";
import { useSocket } from "./useSocket";
import { useGameStore } from "../store";
import { SocketEvents } from "../services/socketEvents";

export function useAnswer(roomId) {
  const { send } = useSocket();
  const { submitAnswer, isAnswerSubmitted, currentQuestion } = useGameStore();

  const submit = useCallback(
    (choiceId) => {
      if (isAnswerSubmitted()) return;

      submitAnswer(choiceId);

      send(SocketEvents.SUBMIT_ANSWER, {
        roomId,
        questionId: currentQuestion?.id,
        choiceId,
      });
    },
    [roomId, currentQuestion?.id, isAnswerSubmitted, submitAnswer, send]
  );

  return { submit, isAnswerSubmitted: isAnswerSubmitted() };
}