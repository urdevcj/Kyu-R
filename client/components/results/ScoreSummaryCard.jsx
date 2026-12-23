import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { formatScore } from "@/utils/formatters";

function MetricTile({ label, value, detail, children }) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5">
      <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-[var(--md-sys-color-on-surface-variant)]">
        {label}
      </span>
      <strong className="mt-2 block text-2xl font-bold tabular-nums text-[var(--md-sys-color-on-surface)] sm:text-3xl">
        {value}
      </strong>
      {detail && (
        <span className="mt-1 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
          {detail}
        </span>
      )}
      {children}
    </div>
  );
}

export default function ScoreSummaryCard({
  score,
  rank,
  totalPlayers,
  correctCount,
  totalQuestions,
  quizTitle,
  gameMode,
  className,
}) {
  const accuracy = totalQuestions > 0 && correctCount != null
    ? Math.round((correctCount / totalQuestions) * 100)
    : null;

  return (
    <section
      aria-label="Your match summary"
      className={cn(
        "flex flex-col gap-4 rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:gap-5 sm:p-6",
        className
      )}
    >
      <div className="flex flex-col gap-4 rounded-2xl bg-[var(--md-sys-color-primary-container)] p-5 text-[var(--md-sys-color-on-primary-container)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <span className="text-xs font-bold uppercase tracking-[0.12em]">Final score</span>
          {score != null && (
            <strong className="mt-1 block font-display text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">
              {formatScore(score)}
            </strong>
          )}
          {(quizTitle || gameMode) && (
            <p className="mt-2 truncate text-sm font-medium">
              {[quizTitle, gameMode ? `${gameMode} mode` : null].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>

        {rank != null && (
          <div className="flex w-fit items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-4 py-3 text-[var(--md-sys-color-on-surface)]">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true">
              <KyuIcon name="trophy" className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">Final rank</span>
              <strong className="mt-0.5 block text-lg font-bold tabular-nums">
                #{rank}{totalPlayers != null ? ` of ${totalPlayers}` : ""}
              </strong>
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {accuracy != null && (
          <MetricTile
            label="Answer accuracy"
            value={`${accuracy}%`}
            detail={`${correctCount} of ${totalQuestions} answers correct`}
          >
            <div
              role="progressbar"
              aria-label="Answer accuracy"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={accuracy}
              aria-valuetext={`${accuracy}% accuracy`}
              className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--md-sys-color-surface-container-high)]"
            >
              <div
                className="h-full rounded-full bg-[var(--md-sys-color-primary)] transition-[width]"
                style={{ width: `${accuracy}%` }}
              />
            </div>
          </MetricTile>
        )}

        {correctCount != null && (
          <MetricTile
            label="Correct answers"
            value={totalQuestions != null ? `${correctCount} / ${totalQuestions}` : String(correctCount)}
            detail="Questions answered correctly"
          />
        )}
      </div>
    </section>
  );
}
