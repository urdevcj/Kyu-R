import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import ResearcherDashboard from "../../components/admin/ResearcherDashboard";
import { getResearchSummary, getPlayerPerformance } from "../../services/performance.service";
import { useUiStore } from "../../store";

export default function AdminResearchPage() {
  const [data, setData] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [playerPerformance, setPlayerPerformance] = useState(null);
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

  async function handlePlayerSelect(userId) {
    setSelectedPlayer(userId);
    try {
      setPlayerPerformance(await getPlayerPerformance(userId));
    } catch (error) {
      toast.error(error.message ?? "Could not load player performance.");
      setPlayerPerformance(null);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Research Dashboard" description="Aggregated performance data across all participants." />
      <ResearcherDashboard data={data} loading={loading} selectedPlayer={selectedPlayer} playerPerformance={playerPerformance} onPlayerSelect={handlePlayerSelect} />
    </div>
  );
}

AdminResearchPage.layout = "admin";
