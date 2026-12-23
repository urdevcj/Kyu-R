import Link from "next/link";
import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { ROUTES } from "@/utils/constants";
import ProgressBar from "@/components/ui/ProgressBar";
import SubjectTag from "@/components/ui/SubjectTag";

export default function WeakTopicsPanel({ topics = [], className }) {
  const sorted = (Array.isArray(topics) ? topics : [])
    .filter((topic) => topic && topic.accuracy != null && topic.accuracy !== "" && Number.isFinite(Number(topic.accuracy)))
    .sort((a, b) => Number(a.accuracy) - Number(b.accuracy));

  return (
    <section
      aria-labelledby="weak-topics-heading"
      className={cn(
        "kyu-performance-chart-surface flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)]",
        "bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-brand)]/10 text-[var(--color-brand)]">
          <KyuIcon name="review" className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="weak-topics-heading" className="text-sm font-bold text-[var(--color-text)]">
            Start with these subjects
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
            Lower recorded accuracy, ordered from lowest to highest. Each subject has at least five recorded answers.
          </p>
        </div>
        {sorted.length > 0 && (
          <span className="shrink-0 rounded-full border border-[var(--md-sys-color-outline-variant)] px-2.5 py-1 text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-surface-variant)]">
            {sorted.length} {sorted.length === 1 ? "subject" : "subjects"}
          </span>
        )}
      </div>

      {sorted.length > 0 ? (
        <ul className="kyu-performance-review-list flex flex-col divide-y divide-[var(--color-border)]" aria-label="Subjects with lower accuracy">
          {sorted.map((topic, index) => {
            const accuracy = Math.min(100, Math.max(0, Number(topic.accuracy)));
            const questionsAnswered = topic.totalAnswered ?? topic.questionsAnswered;
            const hasQuestionCount = questionsAnswered != null && questionsAnswered !== "" && Number.isFinite(Number(questionsAnswered));
            const subject = topic.subjectName || topic.subject || "Unnamed subject";

            return (
              <li key={topic.subjectId ?? topic.subjectName ?? topic.subject ?? `subject-${index}`} className="kyu-performance-review-row py-4 first:pt-0 last:pb-0">
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <SubjectTag subject={subject} size="sm" />
                    <span className="truncate text-xs text-[var(--color-text-muted)]">
                      {hasQuestionCount && `${Number(questionsAnswered)} ${Number(questionsAnswered) === 1 ? "answer" : "answers"}`}
                    </span>
                  </div>
                  <span className="text-sm font-bold tabular-nums text-[var(--color-text)]">
                    {accuracy.toFixed(accuracy % 1 === 0 ? 0 : 1)}%
                  </span>
                </div>

                <div className="mt-3">
                  <div className="kyu-performance-progress-track">
                    <ProgressBar
                      value={accuracy}
                      max={100}
                      size="sm"
                      variant="brand"
                      ariaLabel={`${subject}: ${accuracy}% accuracy`}
                    />
                  </div>
                </div>

                <Link
                  href={topic.subjectId != null
                    ? { pathname: ROUTES.LIBRARY, query: { subject: String(topic.subjectId) } }
                    : ROUTES.LIBRARY}
                  className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
                >
                  {topic.subjectId != null ? "Practice this subject" : "Explore quizzes"}
                  <KyuIcon name="chevronRight" className="h-4 w-4" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-6 text-center text-sm text-[var(--color-text-muted)]">
          No review subjects are available yet. Complete more quiz questions to build a reliable subject score.
        </p>
      )}

      <p className="text-[11px] leading-relaxed text-[var(--color-text-muted)]">
        These are your three lowest-scoring subjects with at least five recorded answers. Scores may change as you complete more quizzes.
      </p>
    </section>
  );
}
