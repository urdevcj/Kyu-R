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
    <main className="kyu-admin-research kyu-admin-research-redesign">
      <header className="kyu-research-hero">
        <div className="kyu-research-hero-copy">
          <span className="kyu-research-eyebrow">RESEARCH & INSIGHTS</span>
          <h1><span className="kyu-research-hero-icon"><KyuIcon name="researcher" className="h-6 w-6" /></span>Research Overview</h1>
          <p>Explore aggregated learning activity and performance trends.</p>
        </div>
        <div className="kyu-research-hero-actions">
          <div className={`kyu-research-status ${loading ? "is-loading" : error ? "is-error" : "is-ready"}`} role="status" aria-live="polite">
            <span className="kyu-research-status-dot" />
            {loading ? "Updating data" : error ? "Data unavailable" : "Data up to date"}
          </div>
          <button type="button" onClick={() => setRetryKey((key) => key + 1)} disabled={loading} className="kyu-research-refresh">
            <KyuIcon name="refresh" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>
      {error && !loading && (
        <div role="alert" className="kyu-research-error">
          <span className="kyu-research-error-icon"><KyuIcon name="warning" className="h-5 w-5" /></span>
          <p>{errorMessage}</p>
          <button type="button" onClick={() => setRetryKey((key) => key + 1)} className="kyu-research-error-retry">Try again</button>
        </div>
      )}
      <ResearcherDashboard data={data} loading={loading} error={error} />
    </main>
  );
}

AdminResearchPage.layout = "admin";
