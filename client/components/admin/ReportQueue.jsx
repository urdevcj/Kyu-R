import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import ReportItem from "@/components/admin/ReportItem";

function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path strokeLinecap="round" d="m16 16 4.2 4.2" /></svg>;
}

function FlagIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M4 21V4m0 1 3.2-1a9 9 0 0 1 5.8.7l.2.1a9 9 0 0 0 5.8.6l1-.3v10l-1 .3a9 9 0 0 1-5.8-.6l-.2-.1a9 9 0 0 0-5.8-.7L4 15" /></svg>;
}

export default function ReportQueue({
  reports,
  loading = false,
  loadError = false,
  statusFilter = "pending",
  onDismiss,
  onMarkReviewed,
  onReportResolved,
  className,
}) {
  const [search, setSearch] = useState("");
  const listRef = useRef(null);
  const visibleReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return reports ?? [];
    return (reports ?? []).filter((report) => [
      report.quiz?.title,
      report.announcement?.title,
      report.comment?.body,
      report.reporter?.displayName,
      report.reason,
      report.targetType,
    ].filter(Boolean).join(" ").toLowerCase().includes(query));
  }, [reports, search]);

  useEffect(() => {
    if (loading || !listRef.current) return undefined;
    const root = listRef.current;
    const items = root.querySelectorAll("[data-kyu-report-row]");
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      || document.documentElement.dataset.reducedMotion === "true";
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("kyu-report-revealed"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("kyu-report-revealed");
        entry.target.classList.remove("kyu-report-pending");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -36px 0px", threshold: 0.04 });
    items.forEach((item, index) => {
      item.style.setProperty("--kyu-report-order", Math.min(index, 8));
      if (!item.classList.contains("kyu-report-revealed")) {
        item.classList.add("kyu-report-pending");
        observer.observe(item);
      }
    });
    return () => observer.disconnect();
  }, [loading, visibleReports]);

  const count = reports?.length ?? 0;

  return (
    <section className={cn("kyu-reports-queue", className)} aria-labelledby="kyu-reports-queue-title">
      <div className="kyu-reports-queue-toolbar">
        <div className="min-w-0">
          <p className="kyu-reports-section-kicker">CURRENT VIEW</p>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h2 id="kyu-reports-queue-title">{statusFilter} reports</h2>
            {!loading && <span className="kyu-reports-count">{count} {count === 1 ? "case" : "cases"}</span>}
          </div>
        </div>
        <label className="kyu-reports-search">
          <SearchIcon />
          <span className="sr-only">Search this report queue</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search this queue" type="search" />
          {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search">×</button>}
        </label>
      </div>

      <div className="kyu-reports-list" ref={listRef} aria-busy={loading}>
        {loading ? (
          <div className="kyu-reports-skeleton-list" role="status" aria-label="Loading reports">
            {[0, 1, 2].map((item) => <div className="kyu-reports-skeleton" key={item}><span /><div><i /><i /><i /></div><b /></div>)}
          </div>
        ) : loadError ? (
          <div className="kyu-reports-empty">
            <span className="kyu-reports-empty-icon"><FlagIcon /></span>
            <h3>Queue unavailable</h3>
            <p>We couldn’t retrieve reports right now. Try switching status and returning to this queue.</p>
          </div>
        ) : visibleReports.length === 0 ? (
          <div className="kyu-reports-empty">
            <span className="kyu-reports-empty-icon"><FlagIcon /></span>
            <h3>{search ? "No matching reports" : statusFilter === "pending" ? "No pending reports" : "No reports in this queue"}</h3>
            <p>{search ? "Try another keyword or clear your search." : statusFilter === "pending" ? "All reported content has been reviewed." : "There are no reports with this status right now."}</p>
          </div>
        ) : (
          <div className="kyu-reports-rows">
            {visibleReports.map((report) => (
              <div className="kyu-reports-row-wrap" data-kyu-report-row key={report.id}>
                <ReportItem report={report} onResolved={onReportResolved} onDismiss={onDismiss} onMarkReviewed={onMarkReviewed} />
              </div>
            ))}
          </div>
        )}
      </div>
      <footer className="kyu-reports-queue-footer">
        <span>MODERATION QUEUE</span>
        <span>{loading ? "SYNCING" : `${visibleReports.length} SHOWN / ${count} TOTAL`}</span>
      </footer>
    </section>
  );
}
