import { useCallback, useEffect, useState } from "react";
import AuthGuard from "@/components/auth/AuthGuard";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileStats from "@/components/profile/ProfileStats";
import QuizHistoryList from "@/components/profile/QuizHistoryList";
import PerformanceDashboard from "@/components/performance/PerformanceDashboard";
import { useProfile } from "@/hooks/useProfile";
import { usePerformance } from "@/hooks/usePerformance";
import { useAuthStore, useUiStore } from "@/store";
import { PROFILE_OVERVIEW_HISTORY_LIMIT, PROFILE_TAB_ITEMS, PROFILE_TABS } from "@/utils/constants";
import { cn } from "@/utils/cn";
import { deleteUserGameHistory, deleteCompletedGameSession } from "@/services/admin.service";

function ProfilePageContent() {
  const { profile, profileError, history, historyError, loading, fetchProfile, fetchHistory } = useProfile();
  const {
    summary, subjectAccuracy, trend, weakTopics, insights, errors: performanceErrors,
    loading: performanceLoading, fetchAll: fetchPerformance, fetchTrend,
  } = usePerformance();
  const { highestRole, roles } = useAuthStore();
  const toast = useUiStore((state) => state.toast);
  const [activeTab, setActiveTab] = useState(PROFILE_TABS.OVERVIEW);
  const [profileHeaderLoading, setProfileHeaderLoading] = useState(true);

  const retryProfile = useCallback(async () => {
    setProfileHeaderLoading(true);
    try {
      await fetchProfile();
    } finally {
      setProfileHeaderLoading(false);
    }
  }, [fetchProfile]);

  useEffect(() => {
    void fetchProfile().finally(() => setProfileHeaderLoading(false));
    void fetchHistory({ limit: PROFILE_OVERVIEW_HISTORY_LIMIT });
  }, [fetchProfile, fetchHistory]);

  const handleDeleteHistory = useCallback(async () => {
    if (!profile?.id || highestRole !== "Developer") return false;
    try {
      await deleteUserGameHistory(profile.id);
      await fetchHistory({ limit: PROFILE_OVERVIEW_HISTORY_LIMIT });
      toast.success("Player game history deleted.");
      return true;
    } catch (error) {
      toast.error(error?.message ?? "Could not delete player game history.");
      return false;
    }
  }, [profile?.id, highestRole, fetchHistory, toast]);

  const handleDeleteSession = useCallback(async (session) => {
    if (highestRole !== "Developer" || !session?.id) return false;
    try {
      await deleteCompletedGameSession(session.id);
      await fetchHistory({ limit: PROFILE_OVERVIEW_HISTORY_LIMIT });
      await Promise.all([fetchPerformance(), fetchTrend()]);
      toast.success("Game session and all participant records deleted.");
      return true;
    } catch (error) {
      toast.error(error?.message ?? "Could not delete this game session.");
      return false;
    }
  }, [highestRole, fetchHistory, fetchPerformance, fetchTrend, toast]);

  const selectTab = useCallback(async (tab) => {
    setActiveTab(tab);
    if (tab === PROFILE_TABS.PERFORMANCE) {
      try {
        await Promise.all([fetchPerformance(), fetchTrend()]);
      } catch (error) {
        console.error("Could not load the selected profile section:", error);
      }
    }
  }, [fetchPerformance, fetchTrend]);

  const performanceData = { summary, subjectAccuracy, trend, weakTopics, insights };

  return (
    <div className="kyu-profile-motion mx-auto flex w-full max-w-6xl flex-col gap-7 pb-8 sm:gap-9">
      {profileError && !profile ? (
        <section role="alert" className="flex flex-col gap-3 rounded-2xl border border-[var(--kyu-error)]/25 bg-[var(--kyu-coral-soft)] p-4 text-sm text-[#702b35] sm:flex-row sm:items-center sm:justify-between">
          <p>{profileError}</p>
          <button
            type="button"
            onClick={() => void retryProfile()}
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-current px-4 text-sm font-semibold transition-colors hover:bg-[var(--kyu-error)] hover:text-white active:bg-[var(--kyu-error)] active:text-white focus-visible:bg-[var(--kyu-error)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-error)]"
          >
            Try again
          </button>
        </section>
      ) : (
        <ProfileHeader user={profile ?? {}} role={roles?.[0]} roles={roles} highestRole={highestRole} loading={profileHeaderLoading} />
      )}

      <nav aria-label="Account sections" className="kyu-profile-navigation -mx-1 min-w-0">
        <div role="tablist" aria-label="Account sections" className="scrollbar-hide flex gap-2 overflow-x-auto px-1 pb-1">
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
                  "min-h-11 shrink-0 rounded-xl px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2",
                  isActive
                    ? "bg-[var(--kyu-purple)] text-white shadow-sm"
                    : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)] hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      <section role="tabpanel" id={`profile-panel-${activeTab}`} aria-labelledby={`profile-tab-${activeTab}`} className="kyu-profile-panel min-w-0" key={activeTab}>
        {activeTab === PROFILE_TABS.OVERVIEW && (
          <div className="kyu-profile-overview space-y-8 sm:space-y-10">
            <ProfileStats stats={profile?.stats ?? profile} loading={profileHeaderLoading} />
            <section aria-labelledby="profile-activity-heading" className="kyu-profile-activity overflow-hidden rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--kyu-border)] px-4 py-4 sm:px-6">
                <div>
                  <h2 id="profile-activity-heading" className="text-lg font-extrabold tracking-tight text-[var(--kyu-ink)]">Recent activity</h2>
                  <p className="mt-1 text-sm text-[var(--kyu-muted)]">Your latest quiz sessions.</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bg-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--kyu-muted)]">
                  <span className="size-1.5 rounded-full bg-[var(--kyu-teal)]" aria-hidden="true" />
                  Latest sessions
                </span>
              </div>
              <div className="p-4 sm:p-6">
                <QuizHistoryList
                  sessions={history.slice(0, PROFILE_OVERVIEW_HISTORY_LIMIT)}
                  loading={loading && !profile}
                  error={historyError}
                  onRetry={() => fetchHistory({ limit: PROFILE_OVERVIEW_HISTORY_LIMIT })}
                  targetUserId={profile?.id}
                  canManageHistory={highestRole === "Developer"}
                  onDeleteHistory={handleDeleteHistory}
                  onDeleteSession={handleDeleteSession}
                />
              </div>
            </section>
          </div>
        )}

        {activeTab === PROFILE_TABS.PERFORMANCE && (
          <section className="kyu-profile-performance min-w-0 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--kyu-border)] pb-4">
              <div>
                <h2 className="text-lg font-extrabold tracking-tight text-[var(--kyu-ink)]">Performance</h2>
                <p className="mt-1 text-sm text-[var(--kyu-muted)]">Accuracy, progress, and practice priorities.</p>
              </div>
            </div>
            {Object.values(performanceErrors).some(Boolean) && (
              <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--kyu-error)]/25 bg-[var(--kyu-coral-soft)] p-4 text-sm text-[#702b35] sm:flex-row sm:items-center sm:justify-between">
                <p>{Object.values(performanceErrors).filter(Boolean).join(" ")}</p>
                <button
                  type="button"
                  onClick={() => { void Promise.all([fetchPerformance(), fetchTrend()]); }}
                  className="inline-flex min-h-10 items-center justify-center rounded-xl border border-current px-4 text-sm font-semibold transition-colors hover:bg-[var(--kyu-error)] hover:text-white active:bg-[var(--kyu-error)] active:text-white focus-visible:bg-[var(--kyu-error)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-error)]"
                >
                  Try again
                </button>
              </div>
            )}
            <PerformanceDashboard data={performanceData} loading={performanceLoading} />
          </section>
        )}
      </section>
    </div>
  );
}

export default function ProfilePage() {
  return <AuthGuard><ProfilePageContent /></AuthGuard>;
}

ProfilePage.layout = "main";
