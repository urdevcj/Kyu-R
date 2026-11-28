import { useEffect } from "react";
import Link from "next/link";
import ProfileHeader from "../../components/profile/ProfileHeader";
import ProfileStats from "../../components/profile/ProfileStats";
import QuizHistoryList from "../../components/profile/QuizHistoryList";
import Spinner from "../../components/ui/Spinner";
import { useProfile } from "../../hooks/useProfile";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";

export default function ProfilePage() {
  const { profile, history, loading, fetchProfile, fetchHistory } = useProfile();
  const { highestRole } = useAuthStore();

  useEffect(() => {
    fetchProfile();
    fetchHistory({ limit: 5 });
  }, [fetchProfile, fetchHistory]);

  if (loading && !profile) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner size="md" color="neutral" label="Loading profile..." /></div>;

  return <div className="mx-auto w-full max-w-7xl space-y-7">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-brand)]">Account center</p><p className="mt-1 text-sm text-[var(--color-text-muted)]">Your identity, learning progress, and recent activity.</p></div><Link href={ROUTES.PROFILE_HISTORY} className="text-sm font-semibold text-[var(--color-brand)] transition-colors hover:text-[var(--color-brand-hover)]">View full history <span aria-hidden="true">→</span></Link></div>
    <ProfileHeader user={profile ?? {}} highestRole={highestRole} isCurrentUser />
    <ProfileStats stats={profile?.stats ?? profile} />
    <section className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-brand)]">Keep it going</p><h2 className="mt-1 font-display text-lg font-bold text-[var(--color-text)]">Recent activity</h2><p className="mt-1 text-sm text-[var(--color-text-muted)]">Your latest quiz sessions in one place.</p></div><Link href={ROUTES.PROFILE_HISTORY} className="rounded-lg px-3 py-2 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-brand)]">See all activity</Link></div>
      <QuizHistoryList sessions={history} loading={loading && !profile} />
    </section>
  </div>;
}
ProfilePage.layout = "main";
