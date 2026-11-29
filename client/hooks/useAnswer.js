import { useCallback, useEffect } from "react";
import { useSocket } from "./useSocket";
import { useGameStore, useRoomStore, useUiStore } from "../store";
import { GAME_MODES } from "../utils/constants";
import { SocketEvents } from "../services/socketEvents";

export function useAnswer(roomId) {
  const { send, getSocketInstance, subscribe } = useSocket();
  const { submitAnswer, rejectAnswer, isAnswerSubmitted, currentQuestion } = useGameStore();
  const { toast } = useUiStore();
  const { mode } = useRoomStore();

  useEffect(() => {
    return subscribe(SocketEvents.ANSWER_REJECTED, ({ questionId, message, retryable }) => {
      if (retryable && questionId) rejectAnswer(questionId);
      if (message) toast.error(message);
    });
  }, [subscribe, rejectAnswer, toast]);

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