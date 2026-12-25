import { useEffect } from "react";
import PerformanceDashboard from "../../components/performance/PerformanceDashboard";
import Button from "../../components/ui/Button";
import { usePerformance } from "../../hooks/usePerformance";

export default function PerformancePage() {
  const {
    summary,
    subjectAccuracy,
    trend,
    weakTopics,
    insights,
    errors,
    loading,
    fetchAll,
    fetchTrend,
  } = usePerformance();

  useEffect(() => {
    fetchAll();
    fetchTrend();
  }, [fetchAll, fetchTrend]);

  const errorMessages = Object.values(errors).filter(Boolean);
  const dashboardData = {
    summary,
    insights,
    subjectAccuracy,
    trend,
    weakTopics,
  };

  return (
    <main className="kyu-performance-motion mx-auto w-full max-w-[90rem] space-y-6 pb-6 sm:space-y-8">
      <header className="kyu-performance-header flex flex-col gap-2 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pb-6">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">
            Learning analytics
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
            Performance
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            Your results, progress, and areas to practice.
          </p>
        </div>
        <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Based on your quiz answers
        </p>
      </header>

      {errorMessages.length > 0 && (
        <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between">
          <p>{errorMessages.join(" ")}</p>
          <Button type="button" size="sm" variant="secondary" onClick={() => { void Promise.all([fetchAll(), fetchTrend()]); }}>Try again</Button>
        </div>
      )}
      <PerformanceDashboard data={dashboardData} loading={loading} />
    </main>
  );
}

PerformancePage.layout = "main";
