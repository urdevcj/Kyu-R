import { useEffect, useRef, useState } from "react";
import ReportQueue from "../../components/admin/ReportQueue";
import { KyuIcon } from "../../components/icons";
import { getReportQueue, resolveReport } from "../../services/report.service";
import { useUiStore } from "../../store";

const STATUSES = ["pending", "reviewed", "dismissed", "actioned"];
const STATUS_ICONS = { pending: "clock", reviewed: "checkCircle", dismissed: "close", actioned: "verified" };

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

  return (
    <main className="kyu-admin-reports space-y-6">
      <header className="kyu-reports-heading" data-kyu-report-reveal>
        <div className="min-w-0">
          <p className="kyu-reports-eyebrow">ADMINISTRATION / MODERATION</p>
          <h1>Report Management</h1>
          <p className="kyu-reports-description">Review reports and moderate content.</p>
        </div>
        <div className="kyu-reports-live-state" aria-live="polite">
          <span className={loading ? "kyu-reports-live-dot is-loading" : "kyu-reports-live-dot"} />
          {loading ? "Updating queue" : loadError ? "Unable to load" : "Queue ready"}
        </div>
      </header>

      <nav className="kyu-reports-status-nav" aria-label="Report status">
        <div className="kyu-reports-status-track" role="group" aria-label="Filter reports by status">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={filter === status ? "kyu-reports-status is-active" : "kyu-reports-status"}
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
            >
              <span className="kyu-reports-status-index" aria-hidden="true"><KyuIcon name={STATUS_ICONS[status]} className="size-4" /></span>
              <span>{status}</span>
              {filter === status && <span className="kyu-reports-status-indicator" />}
            </button>
          ))}
        </div>
      </nav>

      <ReportQueue
        reports={reports}
        loading={loading}
        loadError={loadError}
        statusFilter={filter}
        onReportResolved={handleResolve}
        onDismiss={handleDismiss}
        onRetry={() => setRetryKey((key) => key + 1)}
        onMarkReviewed={(reportId) => handleResolve(reportId, "reviewed")}
      />
    </main>
  );
}

AdminReportsPage.layout = "admin";
