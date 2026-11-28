import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileStats from "../../components/profile/ProfileStats";
import QuizHistoryList from "../../components/profile/QuizHistoryList";
import Spinner from "../../components/ui/Spinner";
import { useProfile } from "../../hooks/useProfile";
import { useAuthStore } from "../../store";

export default function ProfilePage() {
  const { profile, history, loading, fetchProfile, fetchHistory } = useProfile();
  const { highestRole } = useAuthStore();

  useEffect(() => {
    fetchProfile();
    fetchHistory({ limit: 5 });
  }, [fetchProfile, fetchHistory]);

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" />
      {loading && !profile ? (
        <div className="flex justify-center py-12"><Spinner size="md" color="neutral" label="Loading profile..." /></div>
      ) : (
        <>
          <ProfileHeader user={profile ?? {}} highestRole={highestRole} isCurrentUser />
          <ProfileStats stats={profile?.stats ?? profile} />
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[var(--color-text)]">Recent Activity</h2>
              <a href="/profile/history" className="text-sm font-medium text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-hover)]">View all</a>
            </div>
            <QuizHistoryList sessions={history} loading={loading} />
          </section>
        </>
      )}
    </div>
  );
}

ProfilePage.layout = "main";
