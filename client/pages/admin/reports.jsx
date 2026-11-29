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
      toast.success("Report resolved.");
    } catch {
      toast.error("Could not resolve report.");
    }
  }

  async function handleDismiss(reportId) {
    try {
      await resolveReport(reportId, "dismissed");
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      toast.success("Report dismissed.");
    } catch {
      toast.error("Could not dismiss report.");
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reports"
        description="Review and act on community-submitted reports."
      />

      <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter reports by status">
        {["pending", "reviewed", "dismissed", "actioned"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            aria-pressed={filter === status}
            className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]/30 ${
              filter === status
                ? "bg-[var(--color-brand)] text-white"
                : "border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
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