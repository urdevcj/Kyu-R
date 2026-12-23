import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import DifficultyBadge from "@/components/ui/DifficultyBadge";
import SubjectTag from "@/components/ui/SubjectTag";
import ReviewAnswerDiff from "@/components/review/ReviewAnswerDiff";
import ReviewExplanation from "@/components/review/ReviewExplanation";

export default function ReviewQuestionCard({
  question,
  index,
  submittedChoiceId,
  className,
}) {
  const {
    text,
    difficulty,
    subject,
    answerChoices,
    explanation,
  } = question;

  const correctChoice = answerChoices?.find((c) => c.isCorrect);
  const submittedChoice = answerChoices?.find(
    (c) => c.id === submittedChoiceId
  );

  // A null submittedChoice means the player timed out without answering.
  const hasNoRecordedAnswer = submittedChoiceId == null;
  const wasCorrect =
    !hasNoRecordedAnswer && submittedChoiceId === correctChoice?.id;

  return (
    <article
      className={cn(
        "flex flex-col gap-5 rounded-2xl border border-neutral-200/90 bg-white p-5 shadow-[0_0.375rem_1.375rem_rgb(20_20_40/0.045)] sm:p-6",
        "dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-none",
        className
      )}
    >
      {/* Question number and meta */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3 dark:border-neutral-800">
          <span className="text-xs font-semibold uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
            Question {index + 1}
          </span>

          <div className="flex items-center gap-1.5">
            {subject && <SubjectTag subject={subject} size="sm" />}
            {difficulty && <DifficultyBadge difficulty={difficulty} size="sm" />}
          </div>
        </div>

        {/* Result label */}
        <span
          className={cn(
            "text-xs font-semibold",
            wasCorrect
              ? "text-correct"
              : hasNoRecordedAnswer
              ? "text-neutral-400 dark:text-neutral-500"
              : "text-error"
          )}
        >
          {wasCorrect ? "Correct" : hasNoRecordedAnswer ? "No answer recorded" : "Incorrect"}
        </span>
      </div>

      {/* Question text */}
      <p className="text-base font-semibold leading-relaxed text-neutral-900 dark:text-neutral-50 sm:text-lg">
        {text}
      </p>

      {/* Answer diff */}
      {!wasCorrect && (
        <ReviewAnswerDiff
          submittedChoice={submittedChoice}
          correctChoice={correctChoice}
          didTimeout={hasNoRecordedAnswer}
        />
      )}

      {/* Explanation */}
      {explanation && (
        <ReviewExplanation explanation={explanation} />
      )}
    </article>
  );
}