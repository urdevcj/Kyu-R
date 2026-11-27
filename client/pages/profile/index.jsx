import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { ProfileHeader } from "../../components/profile/ProfileHeader";
import { ProfileStats } from "../../components/profile/ProfileStats";
import { QuizHistoryList } from "../../components/profile/QuizHistoryList";
import { useProfile } from "../../hooks/useProfile";

export default function ProfilePage() {
  const { profile, history, loading, fetchProfile, fetchHistory } = useProfile();

  useEffect(() => {
    fetchProfile();
    fetchHistory({ limit: 5 });
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" />

      <ProfileHeader profile={profile} loading={loading} />

      <ProfileStats profile={profile} loading={loading} />

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold text-lg text-[var(--color-text)]">
            Recent Activity
          </h2>
          <a
            href="/profile/history"
            className="text-sm font-medium text-[var(--color-brand)] hover:text-[var(--color-brand-hover)] transition-colors"
          >
            View all
          </a>
        </div>
        <QuizHistoryList history={history} loading={loading} limit={5} />
      </section>
    </div>
  );
}

ProfilePage.layout = "main";