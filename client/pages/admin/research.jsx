import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import ResearcherDashboard from "../../components/admin/ResearcherDashboard";
import { getResearchSummary } from "../../services/performance.service";
import { useUiStore } from "../../store";

export default function AdminResearchPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  useEffect(() => {
    let active = true;
    setLoading(true);
    getResearchSummary()
      .then((summary) => { if (active) setData(summary); })
      .catch((error) => { if (active) toast.error(error.message ?? "Could not load research data."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [toast]);

  return (
    <div className="admin-page space-y-5">
      <PageHeader title="Research Dashboard" description="Aggregated performance data across all participants." />
      <ResearcherDashboard data={data} loading={loading} />
    </div>
  );
}

AdminResearchPage.layout = "admin";
