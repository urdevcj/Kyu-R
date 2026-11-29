import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import ReportQueue from "../../components/admin/ReportQueue";
import {
  getReportQueue,
  resolveReport,
} from "../../services/report.service";
import { useUiStore } from "../../store";

export default function AdminReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("pending");
  const { toast } = useUiStore();

  useEffect(() => {
    fetchReports(filter);
  }, [filter]);

  async function fetchReports(status) {
    setLoading(true);
    try {
      const data = await getReportQueue({ status });
      setReports(data?.reports ?? []);
    } catch {
      toast.error("Could not load reports.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResolve(reportId, data) {
    try {
      await resolveReport(reportId, data);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      return true;
    } catch {
      return false;
    }
  }

  async function handleDismiss(reportId) {
    try {
      await resolveReport(reportId, "dismissed");
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      return true;
    } catch {
      return false;
    }
  }

  return (
    <div className="admin-page space-y-8">
      <PageHeader
        title="Reports"
        description="Review and act on community-submitted reports."
      />

      <div className="flex max-w-full flex-wrap gap-2 pb-1" role="group" aria-label="Filter reports by status">
        {["pending", "reviewed", "dismissed", "actioned"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            aria-pressed={filter === status}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]/30 ${
              filter === status
                ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]"
                : "border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-on-surface)]/[0.08] hover:text-[var(--md-sys-color-on-surface)]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <ReportQueue
        reports={reports}
        loading={loading}
        statusFilter={filter}
        onReportResolved={(reportId, status) => handleResolve(reportId, status)}
        onDismiss={handleDismiss}
        onMarkReviewed={(reportId) => handleResolve(reportId, "reviewed")}
      />
    </div>
  );
}

AdminReportsPage.layout = "admin";