import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { PerformanceDashboard } from "../../components/performance/PerformanceDashboard";
import { SubjectAccuracyChart } from "../../components/performance/SubjectAccuracyChart";
import { ImprovementTrendChart } from "../../components/performance/ImprovementTrendChart";
import { WeakTopicsPanel } from "../../components/performance/WeakTopicsPanel";
import { InsightCard } from "../../components/performance/InsightCard";
import { usePerformance } from "../../hooks/usePerformance";

export default function PerformancePage() {
  const {
    summary,
    subjectAccuracy,
    trend,
    weakTopics,
    insights,
    loading,
    fetchAll,
    fetchTrend,
  } = usePerformance();

  useEffect(() => {
    fetchAll();
    fetchTrend();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Performance"
        description="Track your accuracy and improvement over time."
      />

      {insights.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {insights.map((insight, i) => (
            <InsightCard key={i} insight={insight} />
          ))}
        </div>
      )}

      <PerformanceDashboard summary={summary} loading={loading} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SubjectAccuracyChart data={subjectAccuracy} loading={loading} />
        <WeakTopicsPanel topics={weakTopics} loading={loading} />
      </div>

      <ImprovementTrendChart
        data={trend}
        loading={loading}
        onRangeChange={(range) => fetchTrend({ range })}
      />
    </div>
  );
}

PerformancePage.layout = "main";