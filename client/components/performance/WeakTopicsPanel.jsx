import { cn } from "@/utils/cn";
import ProgressBar from "@/components/ui/ProgressBar";
import SubjectTag from "@/components/ui/SubjectTag";

const REVIEW_ICON = (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6.5v4m0 3h.01M8.3 3.4 2.7 13a2 2 0 0 0 1.7 3h11.2a2 2 0 0 0 1.7-3L11.7 3.4a2 2 0 0 0-3.4 0Z" />
  </svg>
);

export default function WeakTopicsPanel({ topics = [], className }) {
  const sorted = [...topics]
    .filter((topic) => topic && Number.isFinite(Number(topic.accuracy)))
    .sort((a, b) => Number(a.accuracy) - Number(b.accuracy));

  return (
    <section
      aria-labelledby="weak-topics-heading"
      className={cn(
        "flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--color-border)]",
        "bg-[var(--color-bg-subtle)] p-4 shadow-sm sm:p-5",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-warning/10 text-warning dark:bg-warning/15">
          {REVIEW_ICON}
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="weak-topics-heading" className="text-sm font-bold text-[var(--color-text)]">
            Topics to review
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
            Subjects with accuracy below 60%, ordered from lowest to highest.
          </p>
        </div>
        {sorted.length > 0 && (
          <span className="shrink-0 rounded-full bg-warning/10 px-2.5 py-1 text-xs font-semibold tabular-nums text-warning dark:bg-warning/15">
            {sorted.length} {sorted.length === 1 ? "topic" : "topics"}
          </span>
        )}
      </div>

      {sorted.length > 0 ? (
        <ul className="flex flex-col divide-y divide-[var(--color-border)]" aria-label="Topics with lower accuracy">
          {sorted.map((topic, index) => {
            const accuracy = Math.min(100, Math.max(0, Number(topic.accuracy)));
            const questionsAnswered = Number(topic.questionsAnswered);
            const missedCount = Number(topic.missedCount);
            const hasQuestionCount = Number.isFinite(questionsAnswered);
            const hasMissedCount = topic.missedCount != null && Number.isFinite(missedCount);
            const subject = topic.subject || "Unnamed subject";

            return (
              <li key={topic.subject ?? `topic-${index}`} className="py-4 first:pt-0 last:pb-0">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <SubjectTag subject={subject} size="sm" />
                    <span className="truncate text-xs text-[var(--color-text-muted)]">
                      {hasQuestionCount && `${questionsAnswered} ${questionsAnswered === 1 ? "question" : "questions"}`}
                    </span>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-[var(--color-text)]">
                    {accuracy.toFixed(accuracy % 1 === 0 ? 0 : 1)}%
                  </span>
                </div>

                <div className="mt-3">
                  <ProgressBar
                    value={accuracy}
                    max={100}
                    size="sm"
                    variant="error"
                    ariaLabel={`${subject}: ${accuracy}% accuracy`}
                  />
                </div>

                {hasMissedCount && (
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {missedCount} {missedCount === 1 ? "question" : "questions"} missed
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-6 text-center text-sm text-[var(--color-text-muted)]">
          No review topics are available right now. Keep completing quizzes to update this section.
        </p>
      )}

      <p className="text-[11px] leading-relaxed text-[var(--color-text-muted)]">
        Use these results as a guide for choosing what to practice next. Your scores may change as you complete more quizzes.
      </p>
    </section>
  );
}
