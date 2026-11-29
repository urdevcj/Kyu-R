import { useEffect, useState } from "react";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileStats from "../../components/profile/ProfileStats";
import QuizHistoryList from "../../components/profile/QuizHistoryList";
import SavedQuizList from "../../components/profile/SavedQuizList";
import PerformanceDashboard from "../../components/performance/PerformanceDashboard";
import AccountSettingsForm from "../../components/profile/AccountSettingsForm";
import Spinner from "../../components/ui/Spinner";
import { useProfile } from "../../hooks/useProfile";
import { usePerformance } from "../../hooks/usePerformance";
import { useAuthStore } from "../../store";

const PROFILE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "history", label: "Quiz History" },
  { id: "saved", label: "Saved Quizzes" },
  { id: "performance", label: "Performance" },
  { id: "settings", label: "Settings" },
];

export default function ProfilePage() {
  const {
    profile,
    history,
    savedQuizzes,
    loading,
    fetchProfile,
    fetchHistory,
    fetchSavedQuizzes,
  } = useProfile();
  const { highestRole } = useAuthStore();
  const [activeTab, setActiveTab] = useState("overview");
  const {
    subjectAccuracy,
    trend,
    weakTopics,
    insights,
    loading: performanceLoading,
    fetchAll,
    fetchTrend,
  } = usePerformance();

  useEffect(() => {
    fetchProfile();
    fetchHistory({ limit: 5 });
  }, [fetchProfile, fetchHistory]);

  useEffect(() => {
    if (activeTab === "history") {
      fetchHistory();
    }

    if (activeTab === "saved") {
      fetchSavedQuizzes();
    }

    if (activeTab === "performance") {
      fetchAll();
      fetchTrend();
    }
  }, [activeTab, fetchHistory, fetchSavedQuizzes, fetchAll, fetchTrend]);

  if (loading && !profile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="md" color="neutral" label="Loading profile..." />
      </div>
    );
  }

  const performanceData = {
    insights,
    subjectAccuracy,
    trend,
    weakTopics,
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
          Account center
        </p>
        <p className="text-sm text-[var(--color-text-muted)]">
          Your identity, learning progress, and activity in one place.
        </p>
      </div>

      <ProfileHeader
        user={profile ?? {}}
        highestRole={highestRole}
        isCurrentUser
      />

      <section aria-label="Profile sections" className="min-w-0">
        <div className="sticky top-0 z-20 -mx-4 border-b border-[var(--color-border)] bg-white/95 px-4 shadow-sm backdrop-blur-md dark:bg-neutral-950/95 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          <div
            role="tablist"
            aria-label="Profile sections"
            className="scrollbar-hide flex min-w-0 items-center gap-1 overflow-x-auto"
          >
            {PROFILE_TABS.map((tab) => {
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  id={`profile-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`profile-panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex min-h-11 shrink-0 items-center justify-center px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand sm:px-4 ${
                    isActive
                      ? "text-brand"
                      : "text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100"
                  }`}
                >
                  {tab.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand transition-opacity duration-200 sm:inset-x-4 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "overview" && (
          <div
            id="profile-panel-overview"
            role="tabpanel"
            aria-labelledby="profile-tab-overview"
            tabIndex={0}
            className="space-y-7 pt-6 focus-visible:outline-none"
          >
            <ProfileStats stats={profile?.stats ?? profile} />

            <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-card dark:bg-neutral-900 sm:rounded-3xl sm:p-6">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                    Keep it going
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-[var(--color-text)]">
                    Recent activity
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    Your five latest quiz sessions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-brand transition-colors hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  View quiz history
                  <span aria-hidden="true" className="ml-1">→</span>
                </button>
              </div>
              <QuizHistoryList
                sessions={(history ?? []).slice(0, 5)}
                loading={loading && !profile}
              />
            </section>
          </div>
        )}

        {activeTab === "history" && (
          <div
            id="profile-panel-history"
            role="tabpanel"
            aria-labelledby="profile-tab-history"
            tabIndex={0}
            className="pt-6 focus-visible:outline-none"
          >
            <section className="rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-card dark:bg-neutral-900 sm:rounded-3xl sm:p-6">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                  Your activity
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">
                  Quiz history
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Review your previous sessions and keep track of your progress.
                </p>
              </div>
              <QuizHistoryList sessions={history} loading={loading} />
            </section>
          </div>
        )}

        {activeTab === "saved" && (
          <div
            id="profile-panel-saved"
            role="tabpanel"
            aria-labelledby="profile-tab-saved"
            tabIndex={0}
            className="pt-6 focus-visible:outline-none"
          >
            <section className="rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-card dark:bg-neutral-900 sm:rounded-3xl sm:p-6">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                  Your collection
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">
                  Saved quizzes
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Pick up where you left off with quizzes you saved.
                </p>
              </div>
              <SavedQuizList quizzes={savedQuizzes} loading={loading} />
            </section>
          </div>
        )}

        {activeTab === "performance" && (
          <div
            id="profile-panel-performance"
            role="tabpanel"
            aria-labelledby="profile-tab-performance"
            tabIndex={0}
            className="pt-6 focus-visible:outline-none"
          >
            <section className="rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-card dark:bg-neutral-900 sm:rounded-3xl sm:p-6">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                  Your progress
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">
                  Performance
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Explore your accuracy, improvement, and topics to strengthen.
                </p>
              </div>
              <PerformanceDashboard
                data={performanceData}
                loading={performanceLoading}
              />
            </section>
          </div>
        )}

        {activeTab === "settings" && (
          <div
            id="profile-panel-settings"
            role="tabpanel"
            aria-labelledby="profile-tab-settings"
            tabIndex={0}
            className="pt-6 focus-visible:outline-none"
          >
            <section className="max-w-3xl rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-card dark:bg-neutral-900 sm:rounded-3xl sm:p-6">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                  Account details
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--color-text)]">
                  Profile settings
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Keep your public profile information up to date.
                </p>
              </div>
              <AccountSettingsForm user={profile ?? {}} />
            </section>
          </div>
        )}
      </section>
    </div>
  );
}

ProfilePage.layout = "main";
