import { cn } from "@/utils/cn";
import ProgressBar from "@/components/ui/ProgressBar";

export default function SubjectAccuracyChart({ data = [], className }) {
  const sorted = (Array.isArray(data) ? data : [])
    .filter((entry) => entry && entry.accuracy != null && entry.accuracy !== "" && Number.isFinite(Number(entry.accuracy)))
    .sort((a, b) => Number(b.accuracy) - Number(a.accuracy));

  return (
    <section
      aria-labelledby="subject-accuracy-title"
      className={cn(
        "kyu-performance-chart-surface flex min-w-0 flex-col gap-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)]",
        "bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5",
        className
      )}
    >
      <div>
        <h3 id="subject-accuracy-title" className="text-sm font-bold text-[var(--color-text)]">
          Accuracy by subject
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
          Compare your recorded quiz accuracy across subjects.
        </p>
      </div>

      {sorted.length > 0 ? (
        <ul className="kyu-performance-subject-list flex flex-col gap-5" aria-label="Subject accuracy results">
          {sorted.map((entry, index) => {
            const accuracy = Math.min(100, Math.max(0, Number(entry.accuracy)));
            const questionsAnswered = entry.totalAnswered ?? entry.questionsAnswered;
            const hasQuestionCount = questionsAnswered != null && questionsAnswered !== "" && Number.isFinite(Number(questionsAnswered));
            const subject = entry.subjectName || entry.subject || "Unnamed subject";

            return (
              <li key={entry.subjectId ?? entry.subjectName ?? entry.subject ?? `subject-${index}`} className="kyu-performance-subject-row min-w-0">
                <div className="mb-2 flex min-w-0 items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-sm font-medium text-[var(--color-text)]" title={subject}>
                    {subject}
                  </span>
                  <div className="flex shrink-0 items-baseline gap-2">
                    <span className="text-sm font-bold tabular-nums text-[var(--color-text)]">
                      {accuracy.toFixed(accuracy % 1 === 0 ? 0 : 1)}%
                    </span>
                    {hasQuestionCount && (
                      <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
                        {Number(questionsAnswered)} {Number(questionsAnswered) === 1 ? "answer" : "answers"}
                      </span>
                    )}
                  </div>
                </div>
                <div className="kyu-performance-progress-track">
                <ProgressBar
                  value={accuracy}
                  max={100}
                  size="sm"
                  variant="brand"
                  ariaLabel={`${subject}: ${accuracy}% accuracy`}
                />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--color-border)] px-4 py-6 text-center text-sm text-[var(--color-text-muted)]">
          Subject accuracy will appear here when valid results are available.
        </p>
      )}
      <p className="text-[11px] text-[var(--color-text-muted)]">
        Percentages are calculated from your recorded answers for each subject.
      </p>
    </section>
  );
}
