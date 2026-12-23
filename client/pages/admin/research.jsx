import { useEffect, useState } from "react";
import ResearcherDashboard from "../../components/admin/ResearcherDashboard";
import { KyuIcon } from "../../components/icons";
import { getResearchSummary } from "../../services/performance.service";
import { useUiStore } from "../../store";

export default function AdminResearchPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { toast } = useUiStore();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    getResearchSummary()
      .then((summary) => { if (active) setData(summary); })
      .catch((requestError) => {
        if (!active) return;
        setError(true);
        toast.error(requestError?.message ?? "Could not load research data.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [toast]);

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
      <ResearcherDashboard data={data} loading={loading} error={error} />
    </main>
  );
}

AdminResearchPage.layout = "admin";
