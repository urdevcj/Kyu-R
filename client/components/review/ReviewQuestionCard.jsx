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

  const correctChoice = answerChoices?.find((choice) => choice.isCorrect);
  const submittedChoice = answerChoices?.find(
    (choice) => choice.id === submittedChoiceId
  );

  const hasNoRecordedAnswer = submittedChoiceId == null;
  const wasCorrect =
    !hasNoRecordedAnswer && submittedChoiceId === correctChoice?.id;

  return (
    <article
      aria-labelledby={`review-question-${index + 1}-prompt`}
      className={cn(
        "kyu-review-question flex flex-col gap-5 rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-lowest)] p-4 shadow-[0_0.375rem_1.375rem_rgb(20_20_40/0.045)] sm:gap-6 sm:p-6",
        className
      )}
    >
      <header className="flex flex-col gap-4 border-b border-[var(--md-sys-color-outline-variant)] pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--md-sys-color-primary)]">
            Question {String(index + 1).padStart(2, "0")}
          </span>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {subject && <SubjectTag subject={subject} size="sm" />}
            {difficulty && <DifficultyBadge difficulty={difficulty} size="sm" />}
          </div>
        </div>

        <span
          className={cn(
            "inline-flex min-h-8 w-fit shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold",
            hasNoRecordedAnswer
              ? "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]"
              : "bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]"
          )}
        >
          <KyuIcon name={hasNoRecordedAnswer ? "clock" : "error"} className="h-4 w-4" />
          {hasNoRecordedAnswer ? "No answer recorded" : "Incorrect"}
        </span>
      </header>

      <h2
        id={`review-question-${index + 1}-prompt`}
        className="font-display text-lg font-semibold leading-relaxed text-[var(--md-sys-color-on-surface)] sm:text-xl"
      >
        {text}
      </h2>

      {!wasCorrect && (
        <ReviewAnswerDiff
          submittedChoice={submittedChoice}
          correctChoice={correctChoice}
          didTimeout={hasNoRecordedAnswer}
          className="sm:grid sm:grid-cols-2"
        />
      )}

      {explanation && <ReviewExplanation explanation={explanation} />}
    </article>
  );
}
