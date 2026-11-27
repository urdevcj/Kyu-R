import { useLeaderboardStore, useAuthStore } from "../store";

export function useLeaderboard() {
  const {
    rankings,
    finalRankings,
    myRank,
    myScore,
    lastUpdated,
    getTopN,
    getMyEntry,
  } = useLeaderboardStore();
  const { user } = useAuthStore();

  const topRankings = getTopN(10);
  const myEntry = getMyEntry(user?.uid);

  return {
    rankings,
    finalRankings,
    topRankings,
    myRank,
    myScore,
    myEntry,
    lastUpdated,
  };
}