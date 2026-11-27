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

export default function PerformanceDashboard({
  data,
  loading = false,
  className,
}) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" color="neutral" label="Loading performance data..." />
      </div>
    );
  }

  const hasData =
    data &&
    (data.insights?.length > 0 ||
      data.subjectAccuracy?.length > 0 ||
      data.trend?.length > 0 ||
      data.weakTopics?.length > 0);

  if (!hasData) {
    return (
      <EmptyState
        icon={CHART_ICON}
        title="No performance data yet"
        description="Play more quizzes to see your accuracy, trends, and weak topics."
        size="md"
      />
    );
  }

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* Insight cards */}
      {data.insights?.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.insights.map((insight, index) => (
            <InsightCard key={index} insight={insight} />
          ))}
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {data.subjectAccuracy?.length > 0 && (
          <SubjectAccuracyChart data={data.subjectAccuracy} />
        )}
        {data.trend?.length > 0 && (
          <ImprovementTrendChart data={data.trend} />
        )}
      </div>

      {/* Weak topics */}
      {data.weakTopics?.length > 0 && (
        <WeakTopicsPanel topics={data.weakTopics} />
      )}
    </div>
  );
}