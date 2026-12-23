import Link from "next/link";
import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { ROUTES } from "@/utils/constants";
import InsightCard from "@/components/performance/InsightCard";
import SubjectAccuracyChart from "@/components/performance/SubjectAccuracyChart";
import ImprovementTrendChart from "@/components/performance/ImprovementTrendChart";
import WeakTopicsPanel from "@/components/performance/WeakTopicsPanel";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";

function MetricCard({ label, value, detail, icon, accent = false }) {
  return (
    <article
      className={cn(
        "kyu-performance-metric min-w-0 rounded-2xl border p-4 sm:p-5",
        accent
          ? "border-[var(--md-sys-color-primary)]/30 bg-[var(--md-sys-color-primary-container)]"
          : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className={cn(
          "text-xs font-semibold",
          accent
            ? "text-[var(--md-sys-color-on-primary-container)]"
            : "text-[var(--md-sys-color-on-surface-variant)]"
        )}>
          {label}
        </p>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-xl",
            accent
              ? "bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-primary)]"
              : "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]"
          )}
          aria-hidden="true"
        >
          <KyuIcon name={icon} className="h-4 w-4" />
        </span>
      </div>
      <p className={cn(
        "mt-3 font-display text-2xl font-bold tracking-tight tabular-nums sm:text-3xl",
        accent
          ? "text-[var(--md-sys-color-on-primary-container)]"
          : "text-[var(--md-sys-color-on-surface)]"
      )}>
        {value}
      </p>
      <p className={cn(
        "mt-1 text-xs leading-relaxed",
        accent
          ? "text-[var(--md-sys-color-on-primary-container)]/80"
          : "text-[var(--md-sys-color-on-surface-variant)]"
      )}>
        {detail}
      </p>
    </article>
  );
}

function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div className="mb-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--md-sys-color-primary)]">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="mt-1 text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl"
      >
        {title}
      </h2>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
        {description}
      </p>
    </div>
  );
}

export default function PerformanceDashboard({
  data,
  loading = false,
  className,
}) {
  const summary = data?.summary ?? null;
  const insights = data?.insights ?? [];
  const subjectAccuracy = data?.subjectAccuracy ?? [];
  const trend = data?.trend ?? [];
  const weakTopics = data?.weakTopics ?? [];

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="kyu-performance-loading flex min-h-64 items-center justify-center rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] py-20"
      >
        <Spinner size="lg" color="neutral" label="Loading performance data..." />
      </div>
    );
  }

  const totalAnswered = Number(summary?.totalAnswered) || 0;
  const totalCorrect = Number(summary?.totalCorrect) || 0;
  const hasData =
    totalAnswered > 0 ||
    subjectAccuracy.length > 0 ||
    trend.length > 0 ||
    weakTopics.length > 0 ||
    insights.length > 0;

  if (!hasData) {
    return (
      <div className="kyu-performance-empty rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-8">
        <EmptyState
          icon={<KyuIcon name="chart" className="h-10 w-10" />}
          title="Your performance data will appear here"
          description="Complete quiz sessions to start building your learning record. Your accuracy, subject breakdown, progress trend, and review priorities will appear as results are recorded."
          action={(
            <Link
              href={ROUTES.LIBRARY}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
            >
              Explore quizzes
            </Link>
          )}
          size="md"
        />
      </div>
    );
  }

  const accuracyValue = summary?.accuracy != null
    ? `${Number(summary.accuracy).toFixed(Number(summary.accuracy) % 1 === 0 ? 0 : 1)}%`
    : "—";

  return (
    <div className={cn("kyu-performance-dashboard flex min-w-0 flex-col gap-8 sm:gap-10", className)}>
      <section aria-labelledby="performance-metrics-heading" className="kyu-performance-snapshot">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--md-sys-color-primary)]">
              Snapshot
            </p>
            <h2
              id="performance-metrics-heading"
              className="mt-1 text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl"
            >
              Your results so far
            </h2>
          </div>
          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            All recorded answers
          </p>
        </div>

        <div className="kyu-performance-metrics-grid grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Overall accuracy"
            value={accuracyValue}
            detail="Correct answers as a share of all answers"
            icon="chart"
            accent
          />
          <MetricCard
            label="Questions answered"
            value={totalAnswered.toLocaleString()}
            detail="Across your recorded subjects"
            icon="quiz"
          />
          <MetricCard
            label="Correct answers"
            value={totalCorrect.toLocaleString()}
            detail="Answers recorded as correct"
            icon="checkCircle"
          />
          <MetricCard
            label="Subjects tracked"
            value={subjectAccuracy.length.toLocaleString()}
            detail="Subjects with performance records"
            icon="grid"
          />
        </div>
      </section>

      {insights.length > 0 && (
        <section aria-labelledby="performance-insights-heading" className="kyu-performance-insights">
          <SectionHeading
            id="performance-insights-heading"
            eyebrow="Highlights"
            title="Learning insights"
            description="Observations based on your recorded subject results."
          />
          <div className="kyu-performance-insights-grid grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {insights.map((insight, index) => (
              <InsightCard
                key={insight.id ?? `${insight.type ?? "insight"}-${index}`}
                insight={insight}
              />
            ))}
          </div>
        </section>
      )}

      {(subjectAccuracy.length > 0 || trend.length > 0) && (
        <section aria-labelledby="performance-analysis-heading" className="kyu-performance-analysis">
          <SectionHeading
            id="performance-analysis-heading"
            eyebrow="Analysis"
            title="Explore your performance"
            description="Compare accuracy across subjects and follow how your results change from week to week."
          />
          <div className="kyu-performance-charts-grid grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-2 xl:gap-5">
            {subjectAccuracy.length > 0 && (
              <SubjectAccuracyChart data={subjectAccuracy} />
            )}
            {trend.length > 0 && (
              <ImprovementTrendChart data={trend} />
            )}
          </div>
        </section>
      )}

      {weakTopics.length > 0 && (
        <section aria-labelledby="performance-review-heading" className="kyu-performance-review">
          <SectionHeading
            id="performance-review-heading"
            eyebrow="Practice priorities"
            title="Subjects to review"
            description="Start with the subjects where your recorded accuracy is lowest. These are useful practice signals, not permanent labels."
          />
          <WeakTopicsPanel topics={weakTopics} />
        </section>
      )}
    </div>
  );
}
