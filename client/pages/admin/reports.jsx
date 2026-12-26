import { useEffect, useRef, useState } from "react";
import ReportQueue from "../../components/admin/ReportQueue";
import { KyuIcon } from "../../components/icons";
import { getReportQueue, resolveReport } from "../../services/report.service";
import { useUiStore } from "../../store";

const STATUSES = [
  { value: "pending", label: "Pending", icon: "clock" },
  { value: "reviewed", label: "Reviewed", icon: "checkCircle" },
  { value: "dismissed", label: "Dismissed", icon: "close" },
  { value: "actioned", label: "Actioned", icon: "verified" },
];

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("pending");
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const requestRef = useRef(0);
  const { toast } = useUiStore();

  useEffect(() => {
    let active = true;
    const requestId = ++requestRef.current;
    setLoading(true);
    setLoadError(false);
    getReportQueue({ status: filter })
      .then((data) => {
        if (!active || requestId !== requestRef.current) return;
        setReports(data?.reports ?? []);
      })
      .catch(() => {
        if (!active || requestId !== requestRef.current) return;
        setReports([]);
        setLoadError(true);
        toast.error("Could not load reports.");
      })
      .finally(() => {
        if (active && requestId === requestRef.current) setLoading(false);
      });
    return () => { active = false; };
  }, [filter, toast, retryKey]);

  async function handleResolve(reportId, data) {
    try {
      await resolveReport(reportId, data);
      setReports((prev) => prev.filter((report) => report.id !== reportId));
      return true;
    } catch {
      return false;
    }
  }

  async function handleDismiss(reportId) {
    try {
      await resolveReport(reportId, "dismissed");
      setReports((prev) => prev.filter((report) => report.id !== reportId));
      return true;
    } catch {
      return false;
    }
  }

  const activeStatus = STATUSES.find((status) => status.value === filter) ?? STATUSES[0];

  return (
    <main className="kyu-admin-reports space-y-5 sm:space-y-6">
      <header className="relative isolate overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--kyu-purple)_20%,var(--kyu-border))] bg-[linear-gradient(112deg,var(--kyu-purple-soft),var(--kyu-card)_68%,var(--kyu-teal-soft))] p-5 shadow-[0_3px_0_rgba(94,53,177,0.06)] sm:rounded-3xl sm:p-7 lg:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--kyu-purple)]/15 bg-[var(--kyu-card)]/85 px-3 py-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[var(--kyu-purple)]">
              <KyuIcon name="flag" className="size-3.5" />
              Community moderation
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--kyu-ink)] sm:text-3xl lg:text-4xl">Reports</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--kyu-muted)] sm:text-[0.95rem]">
              Review reported quizzes and discussion content, then choose the appropriate action.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]/90 px-3.5 py-2.5 shadow-sm" aria-live="polite">
            <span className={loading ? "flex size-8 items-center justify-center rounded-lg bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" : loadError ? "flex size-8 items-center justify-center rounded-lg bg-[var(--kyu-coral-soft)] text-[var(--kyu-error)]" : "flex size-8 items-center justify-center rounded-lg bg-[var(--kyu-teal-soft)] text-[var(--kyu-teal)]"} aria-hidden="true">
              <KyuIcon name={loading ? "refresh" : loadError ? "alertCircle" : "checkCircle"} className="size-4" />
            </span>
            <span>
              <span className="block text-[0.625rem] font-bold uppercase tracking-wider text-[var(--kyu-muted)]">Queue status</span>
              <span className="block text-sm font-extrabold text-[var(--kyu-ink)]">{loading ? "Updating" : loadError ? "Unavailable" : "Ready"}</span>
            </span>
          </div>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 -z-0 size-52 rounded-full border-[1.5rem] border-[var(--kyu-purple)]/5 sm:-right-4 sm:size-64" />
      </header>

      <section className="space-y-3" aria-label="Report status filters">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-[var(--kyu-ink)]">Review queue</h2>
          <span className="text-xs font-medium text-[var(--kyu-muted)]">Select a status to filter reports</span>
        </div>
        <nav className="kyu-reports-status-nav" aria-label="Report status">
          <div className="kyu-reports-status-track" role="group" aria-label="Filter reports by status">
            {STATUSES.map((status) => {
              const active = filter === status.value;
              return (
                <button
                  key={status.value}
                  type="button"
                  className={active ? "kyu-reports-status is-active" : "kyu-reports-status"}
                  aria-pressed={active}
                  onClick={() => setFilter(status.value)}
                >
                  <span className="kyu-reports-status-index" aria-hidden="true"><KyuIcon name={status.icon} className="size-4" /></span>
                  <span>{status.label}</span>
                  {active && <span className="kyu-reports-status-indicator" />}
                </button>
              );
            })}
          </div>
        </nav>
      </section>

      <ReportQueue
        reports={reports}
        loading={loading}
        loadError={loadError}
        statusFilter={activeStatus.label}
        onReportResolved={handleResolve}
        onDismiss={handleDismiss}
        onRetry={() => setRetryKey((key) => key + 1)}
        onMarkReviewed={(reportId) => handleResolve(reportId, "reviewed")}
      />
    </main>
  );
}

AdminReportsPage.layout = "admin";
