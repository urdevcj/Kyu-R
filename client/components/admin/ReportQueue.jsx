import { cn } from "@/utils/cn";
import ReportItem from "@/components/admin/ReportItem";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Selection from "@/components/ui/Selection";

const FLAG_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 3v1.5M3 21v-6m0 0 2.77-.693a9 9 0 0 1 6.208.682l.108.054a9 9 0 0 0 6.086.71l3.114-.732a48.524 48.524 0 0 1-.005-10.499l-3.11.732a9 9 0 0 1-6.085-.711l-.108-.054a9 9 0 0 0-6.208-.682L3 4.5M3 15V4.5"
    />
  </svg>
);

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "reviewed", label: "Reviewed" },
  { value: "all", label: "All reports" },
];

export default function ReportQueue({
  reports,
  loading = false,
  statusFilter,
  onStatusFilterChange,
  onReportResolved,
  className,
}) {
  const isEmpty = !reports || reports.length === 0;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
          Report queue
          {!loading && reports?.length > 0 && (
            <span className="ml-1.5 text-xs font-normal text-neutral-400 dark:text-neutral-500">
              ({reports.length})
            </span>
          )}
        </span>

        <Selection
          id="report-status-filter"
          value={statusFilter ?? "pending"}
          onChange={(value) => onStatusFilterChange(value)}
          options={STATUS_OPTIONS}
          searchable={false}
          clearable={false}
          className="w-36"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner size="md" color="neutral" label="Loading reports..." />
        </div>
      ) : isEmpty ? (
        <EmptyState
          icon={FLAG_ICON}
          title={
            statusFilter === "pending"
              ? "No pending reports"
              : "No reports found"
          }
          description={
            statusFilter === "pending"
              ? "All reported content has been reviewed."
              : "No reports match the current filter."
          }
          size="md"
        />
      ) : (
        <div className="flex flex-col gap-4">
          {reports.map((report) => (
            <ReportItem
              key={report.id}
              report={report}
              onResolved={onReportResolved}
            />
          ))}
        </div>
      )}
    </div>
  );
}