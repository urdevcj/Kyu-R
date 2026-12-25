import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import Avatar from "@/components/ui/Avatar";
import { KyuIcon } from "@/components/icons";
import Spinner from "@/components/ui/Spinner";
import { getPublicProfile } from "@/services/user.service";
import { formatCount } from "@/utils/formatters";

function Stat({ icon, label, value, hint }) {
  return (
    <article className="flex min-h-36 flex-col rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 shadow-[var(--md-sys-elevation-level1)]">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true">
          <KyuIcon name={icon} className="size-5" />
        </span>
        <span className="mt-1 text-[0.625rem] font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">Learning data</span>
      </div>
      <p className="mt-4 break-words font-display text-2xl font-bold leading-tight tracking-tight tabular-nums text-[var(--md-sys-color-on-surface)]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{label}</p>
      <p className="mt-0.5 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{hint}</p>
    </article>
  );
}

export default function PublicPlayerProfilePage() {
  const router = useRouter();
  const userId = router.query.userId ? String(router.query.userId) : "";
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileNotFound, setProfileNotFound] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);

  useEffect(() => {
    if (!router.isReady || !userId) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    setProfileNotFound(false);
    getPublicProfile(userId)
      .then((data) => { if (active) setProfile(data); })
      .catch((requestError) => {
        if (active) {
          const isUnavailable = requestError?.status === 404;
          setProfileNotFound(isUnavailable);
          setError(isUnavailable
            ? "This profile is private or no longer available."
            : requestError?.message || "We couldn't load this player profile.");
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router.isReady, userId, retryAttempt]);

  const memberSince = profile?.createdAt && !Number.isNaN(new Date(profile.createdAt).getTime())
    ? new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date(profile.createdAt))
    : null;
  const stats = profile?.stats ?? {};

  return (
    <div className="kyu-public-profile mx-auto w-full max-w-5xl space-y-5 pb-10 sm:space-y-7">
      <Head><title>{profile?.displayName ? `${profile.displayName} · Player profile` : "Player profile"}</title><meta name="robots" content="index,follow" /></Head>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/leaderboard" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-4 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:border-[var(--md-sys-color-primary)]/40 hover:bg-[var(--md-sys-color-primary-container)]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
          <KyuIcon name="arrowBack" className="size-4" /> Leaderboard
        </Link>
        <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[var(--md-sys-color-surface-container)] px-3 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
          <KyuIcon name="user" className="size-4" /> Public player profile
        </span>
      </div>

      {loading ? (
        <section aria-busy="true" className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
          <Spinner size="xl" color="brand" label="Loading player profile" />
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading player profile…</p>
        </section>
      ) : error ? (
        <section role="alert" className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-5 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true"><KyuIcon name="info" className="size-6" /></span>
          <h1 className="mt-4 text-lg font-bold text-[var(--md-sys-color-on-surface)]">Profile unavailable</h1>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{error}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {!profileNotFound && (
              <button type="button" onClick={() => setRetryAttempt((attempt) => attempt + 1)} className="inline-flex min-h-10 items-center justify-center rounded-full border border-[var(--md-sys-color-outline)] px-4 text-sm font-semibold text-[var(--md-sys-color-on-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]">
                Try again
              </button>
            )}
            <Link href="/leaderboard" className="inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2">Back to leaderboard</Link>
          </div>
        </section>
      ) : profile ? (
        <>
          <section className="relative isolate overflow-hidden rounded-[2rem] border border-[var(--md-sys-color-primary)]/20 bg-gradient-to-br from-[var(--md-sys-color-primary-container)]/65 via-[var(--md-sys-color-surface)] to-[var(--md-sys-color-secondary-container)]/45 p-5 shadow-[var(--md-sys-elevation-level1)] sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full border-[1.5rem] border-[var(--md-sys-color-primary)]/[0.06] sm:size-64" />
            <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
              <div className="shrink-0 rounded-full bg-[var(--md-sys-color-surface)] p-1.5 shadow-sm ring-1 ring-[var(--md-sys-color-primary)]/20">
                <Avatar userId={profile.id} name={profile.displayName || profile.username || "Player"} googlePhotoUrl={profile.googlePhotoUrl || profile.avatarUrl} size="2xl" className="h-24 w-24 sm:h-28 sm:w-28" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--md-sys-color-primary)] px-3 py-1 text-[0.625rem] font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-primary)]">
                    <KyuIcon name="sparkles" className="size-3.5" /> Kyu-R learner
                  </span>
                  {memberSince && <span className="rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]/75 px-3 py-1 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">Member since {memberSince}</span>}
                </div>
                <h1 className="mt-3 max-w-full break-words font-display text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">{profile.displayName || profile.username || "Player"}</h1>
                <p className="mt-1 break-all text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">@{profile.username || "player"}</p>
                {profile.bio ? (
                  <p className="mt-4 max-w-2xl whitespace-pre-line break-words text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)]">{profile.bio}</p>
                ) : (
                  <p className="mt-4 text-sm text-[var(--md-sys-color-on-surface-variant)]">A Kyu-R learner building knowledge through practice.</p>
                )}
              </div>
            </div>
          </section>

          <section aria-labelledby="public-learning-overview" className="space-y-4">
            <div className="flex flex-col gap-2 border-b border-[var(--md-sys-color-outline-variant)] pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Recorded practice</p>
                <h2 id="public-learning-overview" className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Learning overview</h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">A snapshot of this player’s recorded practice performance.</p>
              </div>
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--md-sys-color-surface-container)] px-3 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)] sm:self-auto">
                <KyuIcon name="chart" className="size-4" /> Public summary
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Stat icon="quiz" label="Questions answered" value={formatCount(stats.totalAnswered || 0)} hint="Recorded answers" />
              <Stat icon="checkCircle" label="Correct answers" value={formatCount(stats.totalCorrect || 0)} hint="Across subjects" />
              <Stat icon="performance" label="Accuracy" value={`${Number(stats.accuracy) || 0}%`} hint="Correct / answered" />
              <Stat icon="openBook" label="Subjects practiced" value={formatCount(stats.subjectsPracticed || 0)} hint="With recorded activity" />
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

PublicPlayerProfilePage.layout = "main";
