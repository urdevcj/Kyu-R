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
    <div className="kyu-profile-motion mx-auto flex w-full max-w-5xl flex-col gap-6 pb-8 sm:gap-8">
      {profileError && !profile ? (
        <section role="alert" className="flex flex-col gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between">
          <p>{profileError}</p>
          <button type="button" onClick={() => void retryProfile()} className="inline-flex min-h-10 items-center justify-center rounded-full border border-current px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">Try again</button>
        </section>
      ) : (
        <ProfileHeader user={profile ?? {}} role={roles?.[0]} roles={roles} highestRole={highestRole} loading={profileHeaderLoading} />
      )}

      <div className="kyu-profile-navigation flex min-w-0 flex-col gap-4">
        <div className="kyu-profile-tabs border-b border-[var(--md-sys-color-outline-variant)]">
          <div role="tablist" aria-label="Profile sections" className="scrollbar-hide flex justify-center gap-1 overflow-x-auto">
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
                    "relative min-h-11 shrink-0 rounded-t-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--md-sys-color-primary)]",
                    isActive ? "bg-[var(--md-sys-color-primary-container)]/45 text-[var(--md-sys-color-primary)]" : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container)] hover:text-[var(--md-sys-color-on-surface)]"
                  )}
                >
                  {tab.label}
                  {isActive && <span aria-hidden="true" className="kyu-profile-tab-indicator absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-[var(--md-sys-color-primary)]" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section role="tabpanel" id={`profile-panel-${activeTab}`} aria-labelledby={`profile-tab-${activeTab}`} className="kyu-profile-panel min-w-0" key={activeTab}>
        {activeTab === PROFILE_TABS.OVERVIEW && (
          <div className="kyu-profile-overview space-y-7 sm:space-y-9">
            <ProfileStats stats={profile?.stats ?? profile} loading={profileHeaderLoading} />
            <section aria-labelledby="profile-activity-heading" className="kyu-profile-activity overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] px-4 py-4 sm:px-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Activity</p>
                  <h2 id="profile-activity-heading" className="mt-1 text-lg font-bold text-[var(--md-sys-color-on-surface)]">Recent sessions</h2>
                  <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Your latest activity.</p>
                </div>
                <span className="rounded-lg bg-[var(--md-sys-color-surface-container)] px-2.5 py-1 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">Latest activity</span>
              </div>
              <div className="p-4 sm:p-5">
                <QuizHistoryList sessions={history.slice(0, PROFILE_OVERVIEW_HISTORY_LIMIT)} loading={loading && !profile} error={historyError} onRetry={() => fetchHistory({ limit: PROFILE_OVERVIEW_HISTORY_LIMIT })} targetUserId={profile?.id} canManageHistory={highestRole === "Developer"} onDeleteHistory={handleDeleteHistory} onDeleteSession={handleDeleteSession} />
              </div>
            </section>
          </div>
        )}

        {activeTab === PROFILE_TABS.PERFORMANCE && (
          <section className="kyu-profile-performance min-w-0 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--md-sys-color-outline-variant)] pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Learning data</p>
                <h2 className="mt-1 text-lg font-bold text-[var(--md-sys-color-on-surface)]">Performance</h2>
                <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Accuracy, progress, and practice priorities.</p>
              </div>
            </div>
            {Object.values(performanceErrors).some(Boolean) && (
              <div role="alert" className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between">
                <p>{Object.values(performanceErrors).filter(Boolean).join(" ")}</p>
                <button type="button" onClick={() => { void Promise.all([fetchPerformance(), fetchTrend()]); }} className="inline-flex min-h-10 items-center justify-center rounded-full border border-current px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">Try again</button>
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
