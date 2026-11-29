import { useEffect, useCallback, useRef } from "react";
import { useSocket } from "./useSocket";
import { useGameStore, useRoomStore, useLeaderboardStore, useUiStore } from "../store";
import { useAuthStore } from "../store";
import { SocketEvents } from "../services/socketEvents";
import { getRoomState } from "../services/room.service";

export function useReconnect(roomId) {
  const { subscribe, send } = useSocket();
  const {
    startQuestion,
    clearCurrentQuestion,
    setMyScore,
    setWaitingForOthers,
    setAnswerFeedback,
    setQuestionResult,
  } = useGameStore();
  const { setPlayers, markPlayerReconnected } = useRoomStore();
  const { setRankings, updateMyRank } = useLeaderboardStore();
  const { user } = useAuthStore();
  const { toast } = useUiStore();
  const reconnectTimer = useRef(null);
  

  const attemptReconnect = useCallback(async () => {
    if (!roomId || !user) return;

    try {
      await getRoomState(roomId);
      send(SocketEvents.RECONNECT_ATTEMPT, { roomCode: roomId });
    } catch {
      toast.error("Could not reconnect. The session may have ended.");
    }
  }, [roomId, user, send, toast]);

  const scheduleReconnect = useCallback(() => {
    clearTimeout(reconnectTimer.current);
    reconnectTimer.current = setTimeout(() => {
      attemptReconnect();
    }, 1000);
  }, [attemptReconnect]);

  useEffect(() => {
    if (!roomId) return;

    const cleanups = [
      subscribe(SocketEvents.RECONNECT_STATE, (data) => {
        const {
          question,
          questionResult,
          myAnswer,
          hasAnswered,
          resultQuestionId,
          myAnswerResult,
          questionIndex,
          totalQuestions,
          startTime,
          duration,
          myScore,
          rankings,
          players,
          mode,
          finishedAt,
        } = data;

        if (question) {
          startQuestion(
            question,
            questionIndex,
            totalQuestions,
            startTime,
            duration,
            hasAnswered ? myAnswer : null
          );
        } else if (mode === 'normal' && finishedAt) {
          setWaitingForOthers();
        } else if (mode === 'normal') {
          clearCurrentQuestion();
        }

        if (questionResult) {
          setQuestionResult(questionResult);
        }

        if (myAnswerResult && resultQuestionId) {
          setAnswerFeedback({
            questionId: resultQuestionId,
            result: myAnswerResult.timedOut
              ? "timeout"
              : myAnswerResult.isCorrect
                ? "correct"
                : "incorrect",
            pointsEarned: myAnswerResult.points ?? 0,
          });
        } else if (questionResult && !hasAnswered) {
          setAnswerFeedback({
            questionId: question?.id,
            result: "timeout",
            pointsEarned: 0,
          });
        } else if (question && hasAnswered && myAnswer) {
          setAnswerFeedback(null);
        }

        setMyScore(myScore ?? 0);
        setRankings(rankings ?? []);
        updateMyRank(rankings ?? [], user?.uid);
        setPlayers(players ?? []);
        if (user?.uid) markPlayerReconnected(user.uid);

        toast.info("Reconnected. Resuming session.");
      }),
    ];

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [roomId, user?.uid, subscribe, startQuestion, clearCurrentQuestion, setMyScore, setAnswerFeedback, setQuestionResult, setRankings, updateMyRank, setPlayers, markPlayerReconnected, setWaitingForOthers, toast]);



  useEffect(() => {
    const cleanups = [
      subscribe(SocketEvents.CONNECT, () => {
        scheduleReconnect();
      }),
    ];

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [subscribe, scheduleReconnect]);

  useEffect(() => {
    return () => clearTimeout(reconnectTimer.current);
  }, []);

  return { attemptReconnect, scheduleReconnect };
}
