import { useEffect, useState, useCallback, useMemo } from "react";
import { useRouter } from "next/router";
import QuestionDisplay from "../../components/game/QuestionDisplay";
import AnswerGrid from "../../components/game/AnswerGrid";
import GameTimer from "../../components/game/GameTimer";
import AnswerResultOverlay from "../../components/game/AnswerResultOverlay";
import KyuIcon from "../../components/icons";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { getQuizById, getQuestionsByQuizId } from "../../services/quiz.service";
import { useUiStore } from "../../store";
import { QUESTION_TIMER } from "../../utils/constants";

export default function SoloPage() {
  const router = useRouter();
  const { quizId } = router.query;
  const { toast } = useUiStore();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [finished, setFinished] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  useEffect(() => {
    if (!router.isReady || typeof quizId !== "string") return;

    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(false);
      setQuiz(null);
      setQuestions([]);
      setIndex(0);
      setSelected(null);
      setSubmitted(false);
      setResult(null);
      setFinished(false);

      try {
        const [quizData, questionData] = await Promise.all([
          getQuizById(quizId),
          getQuestionsByQuizId(quizId),
        ]);

        if (cancelled) return;
        setQuiz(quizData);
        setQuestions(questionData);
        setQuestionStartTime(Date.now());
      } catch (error) {
        if (cancelled) return;
        setLoadError(true);
        toast?.error?.(error?.message || "Could not load quiz.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [router.isReady, quizId, retryAttempt]);

  const currentQuestion = questions[index] ?? null;
  const choices = useMemo(
    () => Array.isArray(currentQuestion?.choices) ? currentQuestion.choices : [],
    [currentQuestion]
  );
  const correctChoice = choices.find((choice) => choice.isCorrect);

  const handleNext = useCallback(() => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }

    setIndex((previous) => previous + 1);
    setSelected(null);
    setSubmitted(false);
    setResult(null);
    setQuestionStartTime(Date.now());
  }, [index, questions.length]);

  const handleSelect = useCallback((choiceId) => {
    if (submitted || !currentQuestion) return;

    setSelected(choiceId);
    setSubmitted(true);
    setResult(choiceId === correctChoice?.id ? "correct" : "incorrect");
  }, [submitted, currentQuestion, correctChoice]);

  const handleExpired = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    setResult("timeout");
  }, [submitted]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--md-sys-color-surface)]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (loadError || !quiz || questions.length === 0) {
    return (
      <EmptyState
        title={loadError ? "Could not load quiz" : "Quiz not available"}
        description={loadError ? "Try again or return to the library." : "This quiz is empty."}
        action={(
          <div className="flex flex-wrap justify-center gap-3">
            {loadError && (
              <button type="button" onClick={() => setRetryAttempt((attempt) => attempt + 1)} className="min-h-11 rounded-full border border-[var(--md-sys-color-outline-variant)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
                Try again
              </button>
            )}
            <button type="button" onClick={() => router.push("/library")} className="min-h-11 rounded-full bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">
              Back to Library
            </button>
          </div>
        )}
      />
    );
  }

  if (finished) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--md-sys-color-surface)] px-4 py-10">
        <div className="w-full max-w-md space-y-5 rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-7 text-center shadow-[0_0.75rem_2.5rem_rgb(20_20_40/0.07)] sm:p-9">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-lg" aria-hidden="true">
            <KyuIcon name="checkCircle" className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[var(--md-sys-color-on-surface)]">Quiz complete</h1>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Solo results aren't saved. Play multiplayer to track progress.</p>
          <button type="button" onClick={() => router.push("/library")} className="w-full rounded-[var(--radius-btn)] bg-brand-gradient px-5 py-3 text-sm font-semibold text-[var(--md-sys-color-on-primary)] shadow-md transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">Back to Library</button>
        </div>
      </div>
    );
  }

  if (!currentQuestion || !currentQuestion.text || choices.length === 0) {
    return (
      <EmptyState
        title="Question unavailable"
        description="This question is incomplete. Contact the quiz creator."
        action={<button type="button" onClick={() => router.push("/library")} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-[var(--md-sys-color-on-primary)]">Back to Library</button>}
      />
    );
  }

  const timeLimit = Number(currentQuestion.timer ?? QUESTION_TIMER.DEFAULT);

  return (
    <div className="game-screen focus-arena relative flex min-h-screen flex-col bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)]">
      <header className="solo-hud sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]/95 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="min-w-0"><p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">Solo practice</p><span className="block max-w-[42vw] truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)] sm:max-w-none">{quiz.title || "Solo Mode"}</span></div>
        <GameTimer
          key={`${currentQuestion.id ?? index}-${questionStartTime}`}
          startTime={questionStartTime}
          timeLimit={Number.isFinite(timeLimit) && timeLimit > 0 ? timeLimit : QUESTION_TIMER.DEFAULT}
          paused={submitted}
          onExpire={handleExpired}
        />
        <span className="rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 py-2 text-xs font-bold tabular-nums text-[var(--md-sys-color-on-secondary-container)]">{index + 1} of {questions.length}</span>
      </header>

      <main className="solo-arena mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-10">
        <section key={`${currentQuestion.id ?? index}-${index}`} className="solo-question-stage question-enter"><div className="solo-stage-label"><span>QUESTION {String(index + 1).padStart(2, "0")}</span><span>{Math.round(((index + 1) / questions.length) * 100)}% COMPLETE</span></div><QuestionDisplay question={currentQuestion} currentIndex={index} total={questions.length} className="solo-question-display" /></section>
        <div key={`answers-${currentQuestion.id ?? index}-${index}`} className="solo-answer-stage question-enter"><div className="solo-answer-heading"><h3>Choose your answer</h3><span>SELECT ONE OPTION</span></div><AnswerGrid
          choices={choices}
          selectedChoiceId={selected}
          correctChoiceId={correctChoice?.id ?? null}
          revealed={submitted}
          disabled={submitted}
          onSelect={handleSelect}
        /></div>
        {submitted && (
          <AnswerResultOverlay
            result={result}
            correctAnswerText={correctChoice?.text}
            explanation={currentQuestion.explanation}
            visible
            className="w-full"
          />
        )}
        {submitted && (
          <button type="button" onClick={handleNext} className="solo-next-action min-h-14 w-full rounded-full bg-[var(--md-sys-color-primary)] px-6 py-4 font-semibold text-[var(--md-sys-color-on-primary)] shadow-sm transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 touch-target sm:ml-auto sm:w-auto sm:min-w-56">
            {index + 1 >= questions.length ? "Finish" : "Next Question"}
          </button>
        )}
      </main>
    </div>
  );
}

SoloPage.layout = "game";
