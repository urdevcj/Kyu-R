import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Avatar from "@/components/ui/Avatar";
import Spinner from "@/components/ui/Spinner";
import { getPublicProfile } from "@/services/user.service";
import { formatCount } from "@/utils/formatters";

function Stat({ label, value, hint }) {
  return (
    <article className="rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4">
      <p className="text-2xl font-bold tracking-tight tabular-nums text-[var(--md-sys-color-on-surface)]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{label}</p>
      <p className="mt-0.5 text-xs text-[var(--md-sys-color-on-surface-variant)]">{hint}</p>
    </article>
  );
}

export default function PublicPlayerProfilePage() {
  const router = useRouter();
  const userId = router.query.userId ? String(router.query.userId) : "";
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!router.isReady || !userId) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    getPublicProfile(userId)
      .then((data) => { if (active) setProfile(data); })
      .catch((requestError) => {
        if (active) setError(requestError?.status === 404
          ? "This profile is private or no longer available."
          : requestError?.message || "We couldn't load this player profile.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router.isReady, userId]);

  const memberSince = profile?.createdAt && !Number.isNaN(new Date(profile.createdAt).getTime())
    ? new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date(profile.createdAt))
    : null;
  const stats = profile?.stats ?? {};

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 pb-10 sm:space-y-8">
      <Head><title>{profile?.displayName ? `${profile.displayName} · Player profile` : "Player profile"}</title><meta name="robots" content="index,follow" /></Head>
      <div className="flex items-center justify-between gap-3">
        <Link href="/leaderboard" className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
          <span aria-hidden="true">←</span> Leaderboard
        </Link>
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">Public player profile</span>
      </div>

      {loading ? (
        <section aria-busy="true" className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
          <Spinner size="xl" color="brand" label="Loading player profile" />
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading player profile…</p>
        </section>
      ) : error ? (
        <section className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-5 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--md-sys-color-surface-container)] text-xl" aria-hidden="true">ⓘ</span>
          <h1 className="mt-4 text-lg font-bold text-[var(--md-sys-color-on-surface)]">Profile unavailable</h1>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{error}</p>
          <Link href="/leaderboard" className="mt-5 inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)]">Back to leaderboard</Link>
        </section>
      ) : profile ? (
        <>
          <section className="rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-5 sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="rounded-full bg-[var(--md-sys-color-primary-container)] p-1.5">
                <Avatar userId={profile.id} name={profile.displayName || profile.username || "Player"} googlePhotoUrl={profile.googlePhotoUrl || profile.avatarUrl} size="2xl" className="h-24 w-24 sm:h-28 sm:w-28" />
              </div>
              <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--md-sys-color-primary)]">Kyu-R player</p>
              <h1 className="mt-2 max-w-full break-words text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">{profile.displayName || profile.username || "Player"}</h1>
              <p className="mt-1 break-all text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">@{profile.username || "player"}</p>
              {profile.bio && <p className="mt-4 max-w-2xl whitespace-pre-line break-words text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">{profile.bio}</p>}
              {memberSince && <p className="mt-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">Member since {memberSince}</p>}
            </div>
          </section>

          <section className="space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Public statistics</p>
              <h2 className="mt-1 text-lg font-bold text-[var(--md-sys-color-on-surface)]">Learning overview</h2>
              <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">A summary of this player's recorded practice performance.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Questions answered" value={formatCount(stats.totalAnswered || 0)} hint="Recorded answers" />
              <Stat label="Correct answers" value={formatCount(stats.totalCorrect || 0)} hint="Across subjects" />
              <Stat label="Accuracy" value={`${Number(stats.accuracy) || 0}%`} hint="Correct / answered" />
              <Stat label="Subjects practiced" value={formatCount(stats.subjectsPracticed || 0)} hint="With recorded activity" />
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

PublicPlayerProfilePage.layout = "main";
