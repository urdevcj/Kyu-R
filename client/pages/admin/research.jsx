import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { ResearcherDashboard } from "../../components/admin/ResearcherDashboard";
import {
  getResearchResults,
  getPlayerPerformance,
} from "../../services/result.service";
import { getResearchPerformance } from "../../services/performance.service";
import { useUiStore } from "../../store";

export default function AdminResearchPage() {
  const [results, setResults] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [playerPerformance, setPlayerPerformance] = useState(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [resultsData, perfData] = await Promise.all([
          getResearchResults(),
          getResearchPerformance(),
        ]);
        setResults(resultsData);
        setPerformance(perfData);
      } catch {
        toast.error("Could not load research data.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  async function handlePlayerSelect(userId) {
    setSelectedPlayer(userId);
    try {
      const data = await getPlayerPerformance(userId);
      setPlayerPerformance(data);
    } catch {
      toast.error("Could not load player performance.");
      setPlayerPerformance(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research Dashboard"
        description="Aggregated performance data across all participants."
      />

      <ResearcherDashboard
        results={results}
        performance={performance}
        selectedPlayer={selectedPlayer}
        playerPerformance={playerPerformance}
        loading={loading}
        onPlayerSelect={handlePlayerSelect}
      />
    </div>
  );
}

AdminResearchPage.layout = "admin";