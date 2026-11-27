import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import PerformanceDashboard from "../../components/performance/PerformanceDashboard";
import { usePerformance } from "../../hooks/usePerformance";

export default function PerformancePage() {
  const {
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

  const dashboardData = {
    insights,
    subjectAccuracy,
    trend,
    weakTopics,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Performance"
        description="Track your accuracy and improvement over time."
      />

      <PerformanceDashboard
        data={dashboardData}
        loading={loading}
      />
    </div>
  );
}

PerformancePage.layout = "main";
