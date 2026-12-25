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
    <article className="flex min-h-36 flex-col rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 shadow-[var(--shadow-card)]">
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-[var(--kyu-teal-soft)] text-[#145b46]" aria-hidden="true">
          <KyuIcon name={icon} className="size-5" />
        </span>
        <span className="mt-1 text-[0.625rem] font-bold uppercase tracking-[0.12em] text-[var(--kyu-muted)]">Learning data</span>
      </div>
      <p className="mt-4 break-words font-display text-2xl font-bold leading-tight tracking-tight tabular-nums text-[var(--kyu-ink)]">{value}</p>
      <p className="mt-1 text-sm font-semibold text-[var(--kyu-ink)]">{label}</p>
      <p className="mt-0.5 text-xs leading-5 text-[var(--kyu-muted)]">{hint}</p>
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
        <Link href="/leaderboard" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-4 text-sm font-semibold text-[var(--kyu-ink)] transition-colors hover:border-[var(--kyu-purple)]/40 hover:bg-[var(--kyu-purple-soft)]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]">
          <KyuIcon name="arrowBack" className="size-4" /> Leaderboard
        </Link>
        <span className="inline-flex min-h-9 items-center gap-2 rounded-full bg-[var(--color-bg-muted)] px-3 text-xs font-semibold text-[var(--kyu-muted)]">
          <KyuIcon name="user" className="size-4" /> Public player profile
        </span>
      </div>

      {loading ? (
        <section aria-busy="true" className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]">
          <Spinner size="xl" color="brand" label="Loading player profile" />
          <p className="text-sm text-[var(--kyu-muted)]">Loading player profile…</p>
        </section>
      ) : error ? (
        <section role="alert" className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-5 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--kyu-teal-soft)] text-[#145b46]" aria-hidden="true"><KyuIcon name="info" className="size-6" /></span>
          <h1 className="mt-4 text-lg font-bold text-[var(--kyu-ink)]">Profile unavailable</h1>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--kyu-muted)]">{error}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {!profileNotFound && (
              <button type="button" onClick={() => setRetryAttempt((attempt) => attempt + 1)} className="inline-flex min-h-10 items-center justify-center rounded-full border border-[var(--kyu-border-strong)] px-4 text-sm font-semibold text-[var(--kyu-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]">
                Try again
              </button>
            )}
            <Link href="/leaderboard" className="inline-flex min-h-10 items-center justify-center rounded-full bg-[var(--kyu-purple)] px-5 text-sm font-semibold text-[#fff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2">Back to leaderboard</Link>
          </div>
        </section>
      ) : profile ? (
        <>
          <section className="relative isolate overflow-hidden rounded-[2rem] border border-[var(--kyu-purple)]/20 bg-gradient-to-br from-[var(--kyu-purple-soft)]/65 via-[var(--kyu-card)] to-[var(--kyu-teal-soft)]/45 p-5 shadow-[var(--shadow-card)] sm:p-8">
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full border-[1.5rem] border-[var(--kyu-purple)]/[0.06] sm:size-64" />
            <div className="relative flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
              <div className="shrink-0 rounded-full bg-[var(--kyu-card)] p-1.5 shadow-sm ring-1 ring-[var(--kyu-purple)]/20">
                <Avatar userId={profile.id} name={profile.displayName || profile.username || "Player"} googlePhotoUrl={profile.googlePhotoUrl || profile.avatarUrl} size="2xl" className="h-24 w-24 sm:h-28 sm:w-28" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--kyu-purple)] px-3 py-1 text-[0.625rem] font-bold uppercase tracking-[0.12em] text-[#fff]">
                    <KyuIcon name="sparkles" className="size-3.5" /> Kyu-R learner
                  </span>
                  {memberSince && <span className="rounded-full border border-[var(--kyu-border)] bg-[var(--kyu-card)]/75 px-3 py-1 text-xs font-medium text-[var(--kyu-muted)]">Member since {memberSince}</span>}
                </div>
                <h1 className="mt-3 max-w-full break-words font-display text-2xl font-bold tracking-tight text-[var(--kyu-ink)] sm:text-3xl">{profile.displayName || profile.username || "Player"}</h1>
                <p className="mt-1 break-all text-sm font-medium text-[var(--kyu-muted)]">@{profile.username || "player"}</p>
                {profile.bio ? (
                  <p className="mt-4 max-w-2xl whitespace-pre-line break-words text-sm leading-7 text-[var(--kyu-muted)]">{profile.bio}</p>
                ) : (
                  <p className="mt-4 text-sm text-[var(--kyu-muted)]">A Kyu-R learner building knowledge through practice.</p>
                )}
              </div>
            </div>
          </section>

          <section aria-labelledby="public-learning-overview" className="space-y-4">
            <div className="flex flex-col gap-2 border-b border-[var(--kyu-border)] pb-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--kyu-purple)]">Recorded practice</p>
                <h2 id="public-learning-overview" className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--kyu-ink)] sm:text-2xl">Learning overview</h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--kyu-muted)]">A snapshot of this player’s recorded practice performance.</p>
              </div>
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-[var(--color-bg-muted)] px-3 py-1.5 text-xs font-medium text-[var(--kyu-muted)] sm:self-auto">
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
