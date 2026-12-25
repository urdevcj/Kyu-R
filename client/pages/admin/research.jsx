import { useEffect, useState } from "react";
import ResearcherDashboard from "../../components/admin/ResearcherDashboard";
import { KyuIcon } from "../../components/icons";
import { getResearchSummary } from "../../services/performance.service";
import { useUiStore } from "../../store";

export default function AdminResearchPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const { toast } = useUiStore();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setErrorMessage("");
    getResearchSummary()
      .then((summary) => { if (active) setData(summary); })
      .catch((requestError) => {
        if (!active) return;
        setError(true);
        const message = requestError?.message ?? "Could not load research data.";
        setErrorMessage(message);
        toast.error(message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [toast, retryKey]);

  return (
    <main className="kyu-admin-research">
      <header className="kyu-research-heading" data-kyu-research-reveal>
        <div>
          <span className="kyu-research-eyebrow">RESEARCH / PERFORMANCE DATA</span>
          <h1 className="flex items-center gap-2"><KyuIcon name="researcher" className="size-6 shrink-0" />Research Overview</h1>
          <p>View learning trends across participants.</p>
        </div>
        <div className={`kyu-research-status ${loading ? "is-loading" : error ? "is-error" : "is-ready"}`} role="status">
          <span className="kyu-research-status-dot" />
          {loading ? "Updating snapshot" : error ? "Data unavailable" : "Overview ready"}
        </div>
      </header>
      {error && !loading && (
        <div role="alert" className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)]">
          <p>{errorMessage}</p>
          <button type="button" onClick={() => setRetryKey((key) => key + 1)} className="inline-flex min-h-10 items-center justify-center rounded-full border border-current px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">Try again</button>
        </div>
      )}
      <ResearcherDashboard data={data} loading={loading} error={error} />
    </main>
  );
}

AdminResearchPage.layout = "admin";
