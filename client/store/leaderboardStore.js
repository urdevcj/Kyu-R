import { create } from "zustand";

const useLeaderboardStore = create((set, get) => ({
  rankings: [],
  finalRankings: [],
  myRank: null,
  myScore: 0,
  lastUpdated: null,

  setRankings: (rankings) =>
    set({
      rankings,
      lastUpdated: Date.now(),
    }),

  updateMyRank: (rankings, myUserId) => {
    const myEntry = rankings.find((r) => r.userId === myUserId);
    if (!myEntry) return;
    set({
      myRank: myEntry.rank,
      myScore: myEntry.score,
    });
  },

  setFinalRankings: (rankings) => set({ finalRankings: rankings }),

  applyLeaderboardUpdate: (rankings, myUserId) => {
    const myEntry = rankings.find((r) => r.userId === myUserId);
    set({
      rankings,
      lastUpdated: Date.now(),
      myRank: myEntry?.rank ?? get().myRank,
      myScore: myEntry?.score ?? get().myScore,
    });
  },

  getTopN: (n) => get().rankings.slice(0, n),

  getMyEntry: (myUserId) =>
    get().rankings.find((r) => r.userId === myUserId) ?? null,

  clear: () =>
    set({
      rankings: [],
      finalRankings: [],
      myRank: null,
      myScore: 0,
      lastUpdated: null,
    }),
}));

export default useLeaderboardStore;