import { useEffect } from "react";
import { useRouter } from "next/router";
import QuestionDisplay from "../../../components/game/QuestionDisplay";
import AnswerGrid from "../../../components/game/AnswerGrid";
import GameTimer from "../../../components/game/GameTimer";
import ScoreDisplay from "../../../components/game/ScoreDisplay";
import LiveLeaderboard from "../../../components/game/LiveLeaderboard";
import AnswerResultOverlay from "../../../components/game/AnswerResultOverlay";
import DisconnectedOverlay from "../../../components/game/DisconnectedOverlay";
import ReconnectingOverlay from "../../../components/game/ReconnectingOverlay";
import QuestionResultBanner from "../../../components/game/QuestionResultBanner";
import Spinner from "../../../components/ui/Spinner";
import { useGame } from "../../../hooks/useGame";
import { useAnswer } from "../../../hooks/useAnswer";
import { useLeaderboard } from "../../../hooks/useLeaderboard";
import { useReconnect } from "../../../hooks/useReconnect";
import { useGameStore, useRoomStore, useAuthStore } from "../../../store";
import { GAME_PHASE } from "../../../utils/constants";

export default function GamePage() {
  const router = useRouter();
  const { roomId } = router.query;

  useGame(roomId);
  const { submit, isAnswerSubmitted } = useAnswer(roomId);
  const { myScore, myRank, topRankings } = useLeaderboard();
  const { attemptReconnect } = useReconnect(roomId);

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

  useEffect(() => {
    if (phase === GAME_PHASE.FINISHED) {
      router.replace(`/room/${roomId}/results`);
    }
  }, [phase, roomId]);

  useEffect(() => {
    if (!roomId) return;
    attemptReconnect();
  }, [roomId]);

  if (phase === GAME_PHASE.WAITING && waitingForOthers) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] px-4 py-10 flex flex-col items-center justify-center gap-6">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-primary)] animate-spin" />
          <h1 className="text-xl font-bold text-[var(--color-text)]">You're all done!</h1>
          <p className="text-sm text-[var(--color-text-muted)]">Waiting for the other players to finish their questions.</p>
        </div>
        <div className="w-full max-w-md">
          <LiveLeaderboard players={topRankings} currentUserId={user?.uid} />
        </div>
        <DisconnectedOverlay players={players} />
        <ReconnectingOverlay onReconnect={attemptReconnect} />
      </div>
    );
  }

  if (phase === GAME_PHASE.LOBBY || !currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--color-bg)]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="game-screen relative">
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[var(--color-border)]">
        <ScoreDisplay score={myScore} rank={myRank} />
        <GameTimer
          startTime={startTime}
          duration={duration}
          disabled={phase !== GAME_PHASE.QUESTION}
        />
        <div className="text-sm font-medium text-[var(--color-text-muted)]">
          {questionIndex + 1} / {totalQuestions}
        </div>
      </header>

      <main className="flex-1 flex flex-col px-4 sm:px-6 py-6 gap-6 max-w-3xl mx-auto w-full">
        <QuestionDisplay
          question={currentQuestion}
          index={questionIndex}
          total={totalQuestions}
        />

        <AnswerGrid
          choices={currentQuestion.choices}
          selectedChoiceId={myAnswer}
          correctChoiceId={questionResult?.correctChoiceId}
          revealed={Boolean(questionResult)}
          disabled={phase !== GAME_PHASE.QUESTION || isAnswerSubmitted}
          onSelect={submit}
        />
      </main>

      <aside className="hidden lg:block fixed right-6 top-24 w-64">
        <LiveLeaderboard players={topRankings} currentUserId={user?.uid} />
      </aside>

      <AnswerResultOverlay
        result={answerFeedback?.result}
        pointsEarned={answerFeedback?.pointsEarned}
        visible={Boolean(answerFeedback)}
      />

      <QuestionResultBanner
        result={answerFeedback?.result ?? (myAnswer ? 'incorrect' : 'timeout')}
        pointsEarned={answerFeedback?.pointsEarned}
        rank={myRank}
        totalPlayers={players.length}
        visible={phase === GAME_PHASE.RESULTS}
      />

      <DisconnectedOverlay players={players} />
      <ReconnectingOverlay onReconnect={attemptReconnect} />
    </div>
  );
}

GamePage.layout = "game";