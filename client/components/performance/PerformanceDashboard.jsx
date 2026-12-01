import { cn } from "@/utils/cn";
import InsightCard from "@/components/performance/InsightCard";
import SubjectAccuracyChart from "@/components/performance/SubjectAccuracyChart";
import ImprovementTrendChart from "@/components/performance/ImprovementTrendChart";
import WeakTopicsPanel from "@/components/performance/WeakTopicsPanel";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";

const CHART_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125z"
    />
  </svg>
);

function MetricCard({ label, value, detail, accent = false }) {
  return (
    <article className="kyu-performance-metric min-w-0 bg-[var(--md-sys-color-surface-container-low)] px-3 py-4 sm:px-5 sm:py-5">
      <p className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
        {label}
      </p>
      <p className={cn(
        "mt-2 text-2xl font-bold tracking-tight tabular-nums sm:text-3xl",
        accent ? "text-[var(--md-sys-color-primary)]" : "text-[var(--md-sys-color-on-surface)]"
      )}>
        {value}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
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
          icon={CHART_ICON}
          title="Your performance data will appear here"
          description="Complete quiz sessions to start building your learning record. Your accuracy, subject breakdown, progress trend, and review priorities will appear as results are recorded."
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

        <div className="kyu-performance-metrics-grid grid min-w-0 grid-cols-2 overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-outline-variant)] gap-px xl:grid-cols-4">
          <MetricCard
            label="Overall accuracy"
            value={accuracyValue}
            detail="Correct answers as a share of all answers"
            accent
          />
          <MetricCard
            label="Questions answered"
            value={totalAnswered.toLocaleString()}
            detail="Across your recorded subjects"
          />
          <MetricCard
            label="Correct answers"
            value={totalCorrect.toLocaleString()}
            detail="Answers recorded as correct"
          />
          <MetricCard
            label="Subjects tracked"
            value={subjectAccuracy.length.toLocaleString()}
            detail="Subjects with performance records"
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
