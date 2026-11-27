import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/router";
import { QuestionDisplay } from "../../components/game/QuestionDisplay";
import { AnswerGrid } from "../../components/game/AnswerGrid";
import { GameTimer } from "../../components/game/GameTimer";
import { QuestionResultBanner } from "../../components/game/QuestionResultBanner";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { getQuizById } from "../../services/quiz.service";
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
  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!quizId) return;

    async function load() {
      setLoading(true);
      try {
        const data = await getQuizById(quizId);
        setQuiz(data);
        setQuestions(data.questions ?? []);
      } catch {
        toast.error("Could not load quiz.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [quizId]);

  const currentQuestion = questions[index] ?? null;

  const handleSelect = useCallback(
    (choiceId) => {
      if (submitted) return;

      setSelected(choiceId);
      setSubmitted(true);

      const correct = currentQuestion?.choices.find((c) => c.isCorrect);
      setResult({
        correct: choiceId === correct?.id,
        correctChoiceId: correct?.id,
        explanation: currentQuestion?.explanation ?? null,
      });
    },
    [submitted, currentQuestion]
  );

  const handleNext = useCallback(() => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }

    setIndex((prev) => prev + 1);
    setSelected(null);
    setSubmitted(false);
    setResult(null);
  }, [index, questions.length]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--color-bg)]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!quiz || !questions.length) {
    return (
      <EmptyState
        title="Quiz not available"
        description="This quiz has no questions or could not be loaded."
        action={{ label: "Back to Library", href: "/library" }}
      />
    );
  }

  if (finished) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--color-bg)] px-4">
        <div className="text-center space-y-4 max-w-sm">
          <h1 className="font-display font-bold text-2xl text-[var(--color-text)]">
            Quiz complete
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            Solo mode results are not saved. Play multiplayer to track your performance.
          </p>
          <button
            onClick={() => router.push("/library")}
            className="px-5 py-2.5 rounded-[var(--radius-btn)] bg-[var(--color-brand)] text-white text-sm font-semibold hover:bg-[var(--color-brand-hover)] transition-colors touch-target"
          >
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-screen relative">
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-[var(--color-border)]">
        <span className="text-sm font-medium text-[var(--color-text-muted)]">
          Solo Mode
        </span>
        <GameTimer
          startTime={Date.now()}
          duration={currentQuestion?.timer ?? QUESTION_TIMER.DEFAULT}
          disabled={submitted}
          onExpired={handleNext}
        />
        <span className="text-sm font-medium text-[var(--color-text-muted)]">
          {index + 1} / {questions.length}
        </span>
      </header>

      <main className="flex-1 flex flex-col px-4 sm:px-6 py-6 gap-6 max-w-3xl mx-auto w-full">
        <QuestionDisplay
          question={currentQuestion}
          index={index}
          total={questions.length}
        />

        <AnswerGrid
          choices={currentQuestion.choices}
          selectedId={selected}
          submitted={submitted}
          result={result}
          onSelect={handleSelect}
        />

        {submitted && (
          <button
            onClick={handleNext}
            className="w-full py-3 rounded-[var(--radius-btn)] bg-[var(--color-brand)] text-white font-semibold hover:bg-[var(--color-brand-hover)] transition-colors touch-target"
          >
            {index + 1 >= questions.length ? "Finish" : "Next Question"}
          </button>
        )}
      </main>

      {result && <QuestionResultBanner result={result} />}
    </div>
  );
}

SoloPage.layout = "game";