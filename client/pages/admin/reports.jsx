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

      <div className="flex max-w-full gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter reports by status">
        {["pending", "reviewed", "dismissed", "actioned"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            aria-pressed={filter === status}\n            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold capitalize transition-all touch-target ${
              filter === status
                ? "bg-gradient-to-r from-pink-500 via-fuchsia-600 to-violet-600 text-white shadow-sm shadow-fuchsia-500/20"
                : "border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)] hover:border-fuchsia-300 hover:bg-fuchsia-500/5 hover:text-[var(--color-text)] dark:hover:border-fuchsia-400/30"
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