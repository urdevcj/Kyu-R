import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import ReportQueue from "../../components/admin/ReportQueue";
import {
  getReportQueue,
  resolveReport,
  dismissReport,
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
      await dismissReport(reportId);
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      toast.success("Report dismissed.");
    } catch {
      toast.error("Could not dismiss report.");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Review and act on community-submitted reports."
      />

      <div className="flex gap-2">
        {["pending", "reviewed", "dismissed", "actioned"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-[var(--radius-btn)] text-sm font-medium capitalize transition-colors touch-target ${
              filter === status
                ? "bg-[var(--color-brand)] text-white"
                : "border border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text)]"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <ReportQueue
        reports={reports}
        loading={loading}
        onResolve={handleResolve}
        onDismiss={handleDismiss}
      />
    </div>
  );
}

AdminReportsPage.layout = "admin";