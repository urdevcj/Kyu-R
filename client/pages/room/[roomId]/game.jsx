import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import QuestionDisplay from "../../../components/game/QuestionDisplay";
import AnswerGrid from "../../../components/game/AnswerGrid";
import GameTimer from "../../../components/game/GameTimer";
import ScoreDisplay from "../../../components/game/ScoreDisplay";
import LiveLeaderboard from "../../../components/game/LiveLeaderboard";
import AnswerResultOverlay from "../../../components/game/AnswerResultOverlay";
import QuestionResultBanner from "../../../components/game/QuestionResultBanner";
import DisconnectedOverlay from "../../../components/game/DisconnectedOverlay";
import Spinner from "../../../components/ui/Spinner";
import { useGame } from "../../../hooks/useGame";
import { useAnswer } from "../../../hooks/useAnswer";
import { useLeaderboard } from "../../../hooks/useLeaderboard";
import { useReconnect } from "../../../hooks/useReconnect";
import { useSocket } from "../../../hooks/useSocket";
import { useGameStore, useRoomStore, useAuthStore } from "../../../store";
import { GAME_PHASE } from "../../../utils/constants";
import { SocketEvents } from "../../../services/socketEvents";
import KyuIcon from "../../../components/icons";

export default function GamePage() {
  const router = useRouter();
  const { roomId } = router.query;
  const [isConnected, setIsConnected] = useState(true);

  useGame(roomId);
  const { submit, isAnswerSubmitted } = useAnswer(roomId);
  const { myScore, myRank, topRankings } = useLeaderboard();
  const { attemptReconnect } = useReconnect(roomId);
  const { subscribe, getSocketInstance } = useSocket();

  const {
    phase,
    currentQuestion,
    questionIndex,
    totalQuestions,
    startTime,
    duration,
    myAnswer,
    questionResult,
    answerFeedback,
  } = useGameStore();

  const { players } = useRoomStore();
  const { user } = useAuthStore();
  const waitingForOthers = useGameStore((state) => state.waitingForOthers);
  const correctAnswerText = currentQuestion?.choices?.find(
    (choice) => choice.id === questionResult?.correctChoiceId
  )?.text;

  useEffect(() => {
    if (phase === GAME_PHASE.FINISHED && roomId) {
      router.replace(`/room/${roomId}/results`);
    }
  }, [phase, roomId, router]);

  useEffect(() => {
    if (!roomId) return;
    attemptReconnect();
  }, [roomId]);

  useEffect(() => {
    const socket = getSocketInstance();
    setIsConnected(Boolean(socket?.connected));

    const cleanups = [
      subscribe(SocketEvents.CONNECT, () => setIsConnected(true)),
      subscribe(SocketEvents.DISCONNECT, () => setIsConnected(false)),
    ];

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [getSocketInstance, subscribe]);

  if (phase === GAME_PHASE.WAITING && waitingForOthers) {
    return (
      <div className="kyu-room-game relative flex min-h-[100dvh] flex-col items-center justify-center gap-6 bg-[var(--md-sys-color-surface)] px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg space-y-2 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]" aria-hidden="true">
            <KyuIcon name="checkCircle" className="h-7 w-7" />
          </span>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--md-sys-color-primary)]">Question completed</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">You're all done!</h1>
          <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Waiting for the other players to finish.</p>
        </div>
        {answerFeedback?.result && (
          <AnswerResultOverlay
            result={answerFeedback.result}
            pointsEarned={answerFeedback.pointsEarned}
            correctAnswerText={correctAnswerText}
            explanation={currentQuestion?.explanation}
            visible
            className="w-full max-w-lg"
          />
        )}
        <div className="w-full max-w-lg rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3 shadow-sm sm:p-5">
          <LiveLeaderboard players={topRankings} currentUserId={user?.uid} />
        </div>
        <DisconnectedOverlay visible={!isConnected} />
      </div>
    );
  }

  if (phase === GAME_PHASE.LOBBY || !currentQuestion) {
    return (
      <div className="kyu-room-game flex min-h-[100dvh] items-center justify-center bg-[var(--md-sys-color-surface)] px-4 py-10">
        {answerFeedback?.result ? (
          <div className="w-full max-w-lg space-y-4 text-center">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface-variant)]">
              {answerFeedback.result === "timeout"
                ? "This question has ended."
                : "Your answer has been recorded."}
            </p>
            <AnswerResultOverlay
              result={answerFeedback.result}
              pointsEarned={answerFeedback.pointsEarned}
              correctAnswerText={correctAnswerText}
              explanation={currentQuestion?.explanation}
              visible
            />
            <DisconnectedOverlay visible={!isConnected} />
          </div>
        ) : (
          <>
            <Spinner size="lg" />
            <DisconnectedOverlay visible={!isConnected} />
          </>
        )}
      </div>
    );
  }

  const hasAnswered = Boolean(myAnswer) || isAnswerSubmitted;
  const resultLabel = answerFeedback?.result === "correct"
    ? "Correct answer"
    : answerFeedback?.result === "incorrect"
      ? "Answer submitted"
      : answerFeedback?.result === "timeout"
        ? "Time is up"
        : hasAnswered
          ? "Waiting for results"
          : "Choose your answer";

  return (
    <div className="kyu-room-game relative min-h-[100dvh] bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] match-arena">
      <header className="match-hud sticky top-0 z-30 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]/95 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex w-full min-w-0 max-w-[90rem] flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.625rem] font-bold uppercase tracking-[0.16em] text-[var(--md-sys-color-on-surface-variant)] sm:text-xs">Live match</p>
            <p className="truncate text-sm font-bold text-[var(--md-sys-color-on-surface)] sm:text-base">Multiplayer quiz</p>
          </div>
          <div className="flex min-w-0 shrink-0 flex-wrap items-center justify-end gap-2 sm:gap-6">
            <ScoreDisplay score={myScore} rank={myRank} totalPlayers={players.length} />
            <div className="h-9 w-px bg-[var(--md-sys-color-outline-variant)]" aria-hidden="true" />
            <GameTimer
              startTime={startTime}
              timeLimit={duration}
              paused={phase !== GAME_PHASE.QUESTION}
              className="flex-row gap-2"
            />
            <div className="hidden min-w-[4.5rem] text-right sm:block">
              <p className="text-[0.625rem] font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">Question</p>
              <p className="text-sm font-bold tabular-nums">{questionIndex + 1}<span className="font-medium text-[var(--md-sys-color-on-surface-variant)]"> / {totalQuestions}</span></p>
            </div>
          </div>
        </div>
      </header>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Question {questionIndex + 1} of {totalQuestions}. {currentQuestion.text}
      </p>

      <main className="match-layout mx-auto grid w-full max-w-[90rem] grid-cols-1 gap-5 px-4 py-5 sm:gap-7 sm:px-6 sm:py-8 xl:grid-cols-[minmax(0,1fr)_21rem] xl:gap-8">
        <section className="min-w-0 space-y-5 sm:space-y-7">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)] sm:text-xs">Your turn</p>
              <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)] sm:text-base">{resultLabel}</p>
            </div>
            <span className="shrink-0 rounded-lg bg-[var(--md-sys-color-primary-container)] px-3 py-1.5 text-xs font-bold tabular-nums text-[var(--md-sys-color-primary)] sm:hidden">
              {questionIndex + 1} / {totalQuestions}
            </span>
            <span className="hidden shrink-0 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] sm:inline">
              {hasAnswered ? "Answer locked" : "Select one option"}
            </span>
          </div>

          <div className="match-question-panel rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-sm sm:p-7 lg:p-9">
            <QuestionDisplay
              question={currentQuestion}
              currentIndex={questionIndex}
              total={totalQuestions}
            />
          </div>

          <section aria-label="Answer choices" className="match-answer-panel space-y-4">
            <div className="flex items-center justify-between gap-3 px-1">
              <h2 className="text-sm font-bold text-[var(--md-sys-color-on-surface)] sm:text-base">Select your answer</h2>
              <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">One answer only</span>
            </div>
            <AnswerGrid
              choices={currentQuestion.choices}
              selectedChoiceId={myAnswer}
              correctChoiceId={questionResult?.correctChoiceId}
              revealed={Boolean(questionResult)}
              disabled={!isConnected || phase !== GAME_PHASE.QUESTION || isAnswerSubmitted}
              onSelect={submit}
              className="gap-3 sm:gap-4"
            />
          </section>

          <p className="px-1 text-center text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]" aria-live="polite">
            {phase === GAME_PHASE.RESULTS
              ? "This question has ended. Get ready for the next one."
              : isAnswerSubmitted
                ? "Your answer has been submitted. You can no longer change it."
                : "Your answer is submitted immediately when you choose an option."}
          </p>
        </section>

        <aside className="match-sidebar min-w-0 space-y-4 xl:sticky xl:top-28 xl:self-start">
          <div className="flex items-center justify-between xl:hidden">
            <h2 className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">Live leaderboard</h2>
            <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{players.length} players</span>
          </div>
          <LiveLeaderboard
            players={topRankings}
            currentUserId={user?.uid}
            className="rounded-[1.75rem] border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5"
          />
          <div className="hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 xl:block">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">Match status</p>
            <p className="mt-1 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Live and in progress</p>
            <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">Scores update as players answer.</p>
          </div>
        </aside>
      </main>

      <AnswerResultOverlay
        result={answerFeedback?.result}
        pointsEarned={answerFeedback?.pointsEarned}
        correctAnswerText={correctAnswerText}
        explanation={currentQuestion?.explanation}
        visible={Boolean(answerFeedback)}
        className="mx-auto mb-6 w-[calc(100%-2rem)] max-w-3xl"
      />
      <QuestionResultBanner
        result={answerFeedback?.result ?? (!isAnswerSubmitted ? "timeout" : undefined)}
        pointsEarned={answerFeedback?.pointsEarned}
        rank={myRank}
        totalPlayers={players.length}
        visible={phase === GAME_PHASE.RESULTS && (Boolean(answerFeedback?.result) || !isAnswerSubmitted)}
        className="sticky bottom-0 z-10"
      />

      <DisconnectedOverlay visible={!isConnected} />
    </div>
  );
}

GamePage.layout = "game";
