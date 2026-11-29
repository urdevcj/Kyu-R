import { useCallback, useEffect, useState } from "react";
import AuthGuard from "@/components/auth/AuthGuard";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStats from "@/components/profile/ProfileStats";
import QuizHistoryList from "@/components/profile/QuizHistoryList";
import SavedQuizList from "@/components/profile/SavedQuizList";
import AccountSettingsForm from "@/components/profile/AccountSettingsForm";
import PerformanceDashboard from "@/components/performance/PerformanceDashboard";
import { useProfile } from "@/hooks/useProfile";
import { usePerformance } from "@/hooks/usePerformance";
import { useAuthStore } from "@/store";
import {
  PROFILE_HISTORY_PAGE_SIZE,
  PROFILE_OVERVIEW_HISTORY_LIMIT,
  PROFILE_TAB_ITEMS,
  PROFILE_TABS,
} from "@/utils/constants";
import { cn } from "@/utils/cn";

function ProfilePageContent() {
  const {
    profile,
    history,
    savedQuizzes,
    loading,
    fetchProfile,
    fetchHistory,
    fetchSavedQuizzes,
  } = useProfile();
  const {
    summary,
    subjectAccuracy,
    trend,
    weakTopics,
    insights,
    loading: performanceLoading,
    fetchAll: fetchPerformance,
    fetchTrend,
  } = usePerformance();
  const { highestRole, roles } = useAuthStore();
  const [activeTab, setActiveTab] = useState(PROFILE_TABS.OVERVIEW);
  const [fullHistory, setFullHistory] = useState([]);
  const [historyPage, setHistoryPage] = useState(1);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const [loadingMoreHistory, setLoadingMoreHistory] = useState(false);

  useEffect(() => {
    void Promise.allSettled([
      fetchProfile(),
      fetchHistory({ limit: PROFILE_OVERVIEW_HISTORY_LIMIT }),
    ]);
  }, [fetchProfile, fetchHistory]);

  useEffect(() => {
    if (activeTab !== PROFILE_TABS.HISTORY) return;
    if (historyPage === 1) {
      setFullHistory(history);
    } else {
      setFullHistory((current) => {
        const existingIds = new Set(current.map((session) => session.id));
        return [
          ...current,
          ...history.filter((session) => !existingIds.has(session.id)),
        ];
      });
    }
    setHasMoreHistory(history.length >= PROFILE_HISTORY_PAGE_SIZE);
    setLoadingMoreHistory(false);
  }, [activeTab, history, historyPage]);

  const selectTab = useCallback(async (tab) => {
    setActiveTab(tab);

    try {
      if (tab === PROFILE_TABS.HISTORY) {
        setFullHistory([]);
        setHistoryPage(1);
        setLoadingMoreHistory(true);
        await fetchHistory({ page: 1, limit: PROFILE_HISTORY_PAGE_SIZE });
      } else if (tab === PROFILE_TABS.SAVED) {
        await fetchSavedQuizzes();
      } else if (tab === PROFILE_TABS.PERFORMANCE) {
        await Promise.all([fetchPerformance(), fetchTrend()]);
      }
    } catch (error) {
      console.error("Could not load the selected profile section:", error);
      setLoadingMoreHistory(false);
    }
  }, [fetchHistory, fetchSavedQuizzes, fetchPerformance, fetchTrend]);

  const handleLoadMoreHistory = useCallback(async () => {
    if (loadingMoreHistory || !hasMoreHistory) return;
    const nextPage = historyPage + 1;
    setLoadingMoreHistory(true);
    setHistoryPage(nextPage);

    try {
      await fetchHistory({
        page: nextPage,
        limit: PROFILE_HISTORY_PAGE_SIZE,
      });
    } catch (error) {
      console.error("Could not load more quiz history:", error);
      setLoadingMoreHistory(false);
    }
  }, [fetchHistory, hasMoreHistory, historyPage, loadingMoreHistory]);

  const performanceData = {
    summary,
    subjectAccuracy,
    trend,
    weakTopics,
    insights,
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-7 pb-8 sm:gap-9">
      <ProfileHeader
        user={profile ?? {}}
        role={roles?.[0]}
        highestRole={highestRole}
      />

      <div className="border-b border-slate-200 dark:border-slate-800">
        <div
          role="tablist"
          aria-label="Profile sections"
          className="scrollbar-hide flex min-h-12 overflow-x-auto overflow-y-hidden"
        >
          {PROFILE_TAB_ITEMS.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`profile-tab-${tab.id}`}
                aria-selected={isActive}
                aria-controls={`profile-panel-${tab.id}`}
                onClick={() => void selectTab(tab.id)}
                className={cn(
                  "relative min-h-12 shrink-0 whitespace-nowrap px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:px-6",
                  isActive
                    ? "text-blue-700 dark:text-blue-300"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                )}
              >
                {tab.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-blue-600 transition-transform duration-200 dark:bg-blue-400 sm:inset-x-6",
                    isActive ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      <section
        role="tabpanel"
        id={`profile-panel-${activeTab}`}
        aria-labelledby={`profile-tab-${activeTab}`}
        className="min-w-0 animate-in fade-in duration-200"
      >
        {activeTab === PROFILE_TABS.OVERVIEW && (
          <div className="space-y-8">
            <ProfileStats stats={profile?.stats ?? profile} />
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                    Keep it going
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                    Recent quiz activity
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    A quick look at your latest learning sessions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void selectTab(PROFILE_TABS.HISTORY)}
                  className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300 dark:hover:bg-blue-950/50"
                >
                  View all history
                  <span aria-hidden="true" className="ml-2">→</span>
                </button>
              </div>
              <QuizHistoryList
                sessions={history.slice(0, PROFILE_OVERVIEW_HISTORY_LIMIT)}
                loading={loading && !profile}
              />
            </section>
          </div>
        )}

        {activeTab === PROFILE_TABS.HISTORY && (
          <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                Your activity
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                Quiz history
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Revisit your previous quiz sessions.
              </p>
            </div>
            <QuizHistoryList
              sessions={fullHistory}
              loading={loading && fullHistory.length === 0}
              loadingMore={loadingMoreHistory}
              hasMore={hasMoreHistory}
              onLoadMore={handleLoadMoreHistory}
            />
          </section>
        )}

        {activeTab === PROFILE_TABS.SAVED && (
          <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                Your collection
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                Saved quizzes
              </h2>
            </div>
            <SavedQuizList quizzes={savedQuizzes} loading={loading} />
          </section>
        )}

        {activeTab === PROFILE_TABS.PERFORMANCE && (
          <section className="space-y-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                Your growth
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                Performance
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Understand your accuracy, trends, and areas to improve.
              </p>
            </div>
            <PerformanceDashboard
              data={performanceData}
              loading={performanceLoading}
            />
          </section>
        )}

        {activeTab === PROFILE_TABS.SETTINGS && (
          <section className="max-w-3xl rounded-3xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                Account
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                Profile settings
              </h2>
            </div>
            <AccountSettingsForm user={profile ?? {}} />
          </section>
        )}
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfilePageContent />
    </AuthGuard>
  );
}

ProfilePage.layout = "main";
