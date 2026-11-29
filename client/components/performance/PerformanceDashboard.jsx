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

function OverviewMetric({ label, value, detail }) {
  return (
    <div className="min-w-0 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
      <p className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] tabular-nums">{value}</p>
      <p className="mt-1 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{detail}</p>
    </div>
  );
}

function SectionHeading({ id, eyebrow, title, description }) {
  return (
    <div className="mb-4">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)]">{eyebrow}</p>
      <h2 id={id} className="mt-1 text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">{title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
    </div>
  );
}

export default function PerformanceDashboard({
  data,
  loading = false,
  className,
}) {
  const insights = data?.insights ?? [];
  const subjectAccuracy = data?.subjectAccuracy ?? [];
  const trend = data?.trend ?? [];
  const weakTopics = data?.weakTopics ?? [];

  if (loading) {
    return (
      <div role="status" aria-live="polite" className="flex min-h-64 items-center justify-center rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] py-20">
        <Spinner size="lg" color="neutral" label="Loading performance data..." />
      </div>
    );
  }

  const hasData =
    insights.length > 0 ||
    subjectAccuracy.length > 0 ||
    trend.length > 0 ||
    weakTopics.length > 0;

  if (!hasData) {
    return (
      <div className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:p-8">
        <EmptyState
          icon={CHART_ICON}
          title="Your learning story starts here"
          description="Complete a few quiz sessions to build your performance overview. Your subject accuracy, progress trend, and topics to review will appear here when data is available."
          size="md"
        />
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-9", className)}>
      <section aria-labelledby="performance-snapshot-heading">
        <div className="mb-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-on-surface-variant)]">At a glance</p>
          <h2 id="performance-snapshot-heading" className="mt-1 text-lg font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">
            Your learning snapshot
          </h2>
          <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
            A quick count of the areas currently represented in your performance data.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <OverviewMetric
            label="Subjects tracked"
            value={subjectAccuracy.length}
            detail="Subjects with recorded accuracy"
          />
          <OverviewMetric
            label="Weeks tracked"
            value={trend.length}
            detail="Weekly accuracy records"
          />
          <OverviewMetric
            label="Subjects to review"
            value={weakTopics.length}
            detail="Lowest-scoring subjects with enough answers"
          />
        </div>
      </section>

      {insights.length > 0 && (
        <section aria-labelledby="performance-insights-heading">
          <SectionHeading
            id="performance-insights-heading"
            eyebrow="Personalized feedback"
            title="Your insights"
            description="Highlights from the performance data available for your account."
          />
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {insights.map((insight, index) => (
              <InsightCard key={insight.id ?? `${insight.type ?? "insight"}-${index}`} insight={insight} />
            ))}
          </div>
        </section>
      )}

      {(subjectAccuracy.length > 0 || trend.length > 0) && (
        <section aria-labelledby="performance-breakdown-heading">
          <SectionHeading
            id="performance-breakdown-heading"
            eyebrow="Explore your results"
            title="Performance breakdown"
            description="Compare how you're doing across subjects and see how your recorded accuracy changes over time."
          />
          <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-5">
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
        <section aria-labelledby="performance-review-heading">
          <SectionHeading
            id="performance-review-heading"
            eyebrow="Next steps"
            title="Subjects to review"
            description="Use your lowest-scoring subjects as a starting point for your next practice session."
          />
          <WeakTopicsPanel topics={weakTopics} />
        </section>
      )}
    </div>
  );
}
