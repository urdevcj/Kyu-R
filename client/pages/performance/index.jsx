import { useEffect } from "react";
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
  }, [fetchAll, fetchTrend]);

  const dashboardData = {
    insights,
    subjectAccuracy,
    trend,
    weakTopics,
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-7 pb-4 sm:space-y-8">
      <header className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-6 sm:px-7 sm:py-8 lg:px-9">
        <div className="relative max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">
            Your learning, at a glance
          </p>
          <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-4xl">
            Performance overview
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)] sm:text-base">
            Understand how you are doing across subjects, follow your accuracy over time,
            and find subjects that may need another look.
          </p>
        </div>
      </header>

      <PerformanceDashboard data={dashboardData} loading={loading} />
    </div>
  );
}

PerformancePage.layout = "main";
