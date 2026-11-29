import { useCallback, useEffect, useState } from "react";
import AuthGuard from "@/components/auth/AuthGuard";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStats from "@/components/profile/ProfileStats";
import QuizHistoryList from "@/components/profile/QuizHistoryList";
import SavedQuizList from "@/components/profile/SavedQuizList";
import PerformanceDashboard from "@/components/performance/PerformanceDashboard";
import { useProfile } from "@/hooks/useProfile";
import { usePerformance } from "@/hooks/usePerformance";
import { useAuthStore } from "@/store";
import {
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

  useEffect(() => {
    void Promise.allSettled([
      fetchProfile(),
      fetchHistory({ limit: PROFILE_OVERVIEW_HISTORY_LIMIT }),
    ]);
  }, [fetchProfile, fetchHistory]);

  const selectTab = useCallback(async (tab) => {
    setActiveTab(tab);
    try {
      if (tab === PROFILE_TABS.SAVED) await fetchSavedQuizzes();
      else if (tab === PROFILE_TABS.PERFORMANCE) await Promise.all([fetchPerformance(), fetchTrend()]);
    } catch (error) {
      console.error("Could not load the selected profile section:", error);
    }
  }, [fetchSavedQuizzes, fetchPerformance, fetchTrend]);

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

      <div className="border-b border-[var(--color-border)]">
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
                  "relative min-h-12 shrink-0 whitespace-nowrap px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-brand)] sm:px-6",
                  isActive
                    ? "text-[var(--color-brand)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                )}
              >
                {tab.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-[var(--color-brand)] transition-transform duration-200 sm:inset-x-6",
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
            <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                    Activity
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">
                    Recent sessions
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    Your latest learning activity at a glance.
                  </p>
                </div>
              </div>
              <QuizHistoryList
                sessions={history.slice(0, PROFILE_OVERVIEW_HISTORY_LIMIT)}
                loading={loading && !profile}
              />
            </section>
          </div>
        )}

        {activeTab === PROFILE_TABS.SAVED && (
          <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
            <div className="mb-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                Your collection
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">
                Saved quizzes
              </h2>
            </div>
            <SavedQuizList quizzes={savedQuizzes} loading={loading} />
          </section>
        )}

        {activeTab === PROFILE_TABS.PERFORMANCE && (
          <section className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                Your growth
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">
                Performance
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Understand your accuracy, trends, and areas to improve.
              </p>
            </div>
            <PerformanceDashboard
              data={performanceData}
              loading={performanceLoading}
            />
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
