import { useEffect, useCallback } from "react";
import { useSocket } from "./useSocket";
import { useGameStore, useLeaderboardStore, useUiStore } from "../store";
import { useAuthStore } from "../store";
import { SocketEvents } from "../services/socketEvents";
import { GAME_PHASE } from "../utils/constants";

export function useGame(roomId) {
  const { subscribe, send } = useSocket();
  const {
    setPhase,
    startQuestion,
    setQuestionResult,
    setMyScore,
    setAnswerFeedback,
    setWaitingForOthers,
    setFinished,
    clear,
  } = useGameStore();
  const { setRankings, setFinalRankings, applyLeaderboardUpdate } =
    useLeaderboardStore();
  const { user } = useAuthStore();
  const { toast } = useUiStore();

  useEffect(() => {
    if (!roomId) return;

    const cleanups = [
      subscribe(SocketEvents.GAME_STARTING, () => {
        setPhase(GAME_PHASE.STARTING);
      }),

      subscribe(
        SocketEvents.QUESTION_START,
        ({ question, questionIndex, totalQuestions, startTime, duration }) => {
          startQuestion(question, questionIndex, totalQuestions, startTime, duration);
        }
      ),

      subscribe(
        SocketEvents.NORMAL_NEXT_QUESTION,
        ({ question, questionIndex, totalQuestions, startTime, duration }) => {
          startQuestion(question, questionIndex, totalQuestions, startTime, duration);
        }
      ),

      subscribe(SocketEvents.ANSWER_RECEIVED, ({ questionId, score, isCorrect, points }) => {
        if (useGameStore.getState().currentQuestion?.id !== questionId) return;
        setMyScore(score);
        setAnswerFeedback({
          questionId,
          result: isCorrect ? 'correct' : 'incorrect',
          pointsEarned: points ?? 0,
        });
      }),

      subscribe(SocketEvents.NORMAL_PLAYER_FINISHED, () => {
        setWaitingForOthers();
      }),

      subscribe(SocketEvents.NORMAL_ANSWER_RESULT, ({ questionId, score, isCorrect, points, timedOut }) => {
        if (useGameStore.getState().currentQuestion?.id !== questionId) return;
        setMyScore(score);
        setAnswerFeedback({
          questionId,
          result: timedOut ? 'timeout' : isCorrect ? 'correct' : 'incorrect',
          pointsEarned: points ?? 0,
        });
      }),

      subscribe(SocketEvents.LEADERBOARD_UPDATE, ({ rankings }) => {
        applyLeaderboardUpdate(rankings, user?.uid);
      }),

      subscribe(SocketEvents.QUESTION_END, ({ result, rankings }) => {
        setQuestionResult(result);
        setRankings(rankings);
      }),

      subscribe(SocketEvents.GAME_FINISHED, ({ finalRankings }) => {
        setFinalRankings(finalRankings);
        setFinished();
      }),

      subscribe(SocketEvents.GAME_ERROR, ({ message }) => {
        toast.error(message);
      }),
    ];

    return () => {
      cleanups.forEach((cleanup) => cleanup());
      clear();
    };
  }, [roomId]);

  const startGame = useCallback(() => {
    send(SocketEvents.GAME_START, { roomId });
  }, [roomId, send]);

  return { startGame };
}