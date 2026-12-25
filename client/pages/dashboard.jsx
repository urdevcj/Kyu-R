import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore, useUiStore } from "../store";
import { getMyPerformance, getMyWeakTopics } from "../services/performance.service";
import { getPublishedQuizzes } from "../services/quiz.service";
import { KyuIcon } from "../components/icons";
import QuizGrid from "../components/quiz/QuizGrid";
import { useModal } from "../hooks/useModal";
import { useQuizLibrary } from "../hooks/useQuizLibrary";
import { useScheduledAccess } from "../hooks/useScheduledAccess";
import { ROUTES } from "../utils/constants";

function WorkspaceAction({ href, title, description, icon }) {
  return (
    <Link
      href={href}
      className="dashboard-workspace-action group flex min-h-[11rem] flex-col justify-between rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-6 transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--kyu-teal-soft)] text-[#145b46]">
          {icon}
        </span>
        <span className="mt-1 text-[var(--kyu-muted)] transition-transform group-hover:translate-x-1"><KyuIcon name="arrowRight" className="h-4 w-4" /></span>
      </div>
      <span className="mt-8 block">
        <span className="block text-base font-semibold tracking-normal text-[var(--kyu-ink)]">{title}</span>
        <span className="mt-1 block text-sm leading-6 text-[var(--kyu-muted)]">{description}</span>
      </span>
    </Link>
  );
}

export default function DashboardPage() {
  const { openModal } = useModal();
  const { toast } = useUiStore();
  const [summary, setSummary] = useState(null);
  const [weakTopics, setWeakTopics] = useState([]);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [performanceOwnerId, setPerformanceOwnerId] = useState(null);
  const [recommendedQuizzes, setRecommendedQuizzes] = useState([]);
  const [recommendedQuizLoading, setRecommendedQuizLoading] = useState(false);
  const [recommendationFailed, setRecommendationFailed] = useState(false);
  const { quizzes, listError, loading, fetchQuizzes } = useQuizLibrary();
  const { allowed, checked } = useScheduledAccess();
  const profile = useAuthStore((state) => state.profile);
  const isTeacher = useAuthStore((state) => state.roles.includes("Teacher"));
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const userIdentity = user?.uid || user?.id || null;
  const personalDataReady = Boolean(userIdentity && performanceOwnerId === userIdentity);
  const personalSummary = personalDataReady ? summary : null;
  const personalWeakTopics = personalDataReady ? weakTopics : [];
  const performancePending = authLoading || (Boolean(userIdentity) && (!personalDataReady || performanceLoading));
  const databaseDisplayName = profile?.display_name || profile?.displayName;
  const displayName = databaseDisplayName || user?.displayName || "there";
  const displayNameLoading = authLoading && !databaseDisplayName;
  const practiceFocus = (Array.isArray(personalWeakTopics) ? personalWeakTopics.slice() : [])
    .filter((topic) => topic && topic.accuracy != null && topic.accuracy !== "" && Number.isFinite(Number(topic.accuracy)))
    .sort((left, right) => Number(left.accuracy) - Number(right.accuracy))[0] ?? null;
  const practiceSubjectId = practiceFocus?.subjectId;
  const practiceSubjectName = practiceFocus?.subjectName || practiceFocus?.subject || "this subject";
  const practiceAccuracy = practiceFocus ? Number(practiceFocus.accuracy) : null;
  const practiceAccuracyLabel = practiceAccuracy == null
    ? null
    : `${practiceAccuracy.toFixed(practiceAccuracy % 1 === 0 ? 0 : 1)}%`;
  const totalAnswered = Number(personalSummary?.totalAnswered) || 0;
  const totalCorrect = Number(personalSummary?.totalCorrect) || 0;
  const rawAccuracy = personalSummary?.accuracy == null ? null : Number(personalSummary.accuracy);
  const progressAccuracy = rawAccuracy == null || !Number.isFinite(rawAccuracy)
    ? "—"
    : `${rawAccuracy.toFixed(rawAccuracy % 1 === 0 ? 0 : 1)}%`;

  useEffect(() => {
    let active = true;
    if (!practiceSubjectId) {
      setRecommendedQuizzes([]);
      setRecommendedQuizLoading(false);
      setRecommendationFailed(false);
      return (
    <div className="dashboard-kyur mx-auto w-full max-w-[88rem] space-y-10 pb-12 sm:space-y-12 lg:space-y-14">
      <section aria-labelledby="dashboard-welcome-heading" className={`dashboard-hero dashboard-hero--${isTeacher ? "teacher" : "student"} relative isolate grid min-w-0 gap-8 overflow-hidden rounded-[2rem] p-6 text-white sm:gap-9 sm:p-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(17rem,.7fr)] lg:items-center lg:gap-10 lg:p-12`}>
        <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-72 w-72 rounded-full border-[2.5rem] border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 right-[28%] -z-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="relative min-w-0">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[.12em] text-white/90">
            <KyuIcon name={isTeacher ? "trophy" : "sparkles"} className="h-4 w-4" />
            {isTeacher ? "TEACHER DASHBOARD" : "STUDENT DASHBOARD"}
          </p>
          <h1 id="dashboard-welcome-heading" className="max-w-2xl text-balance text-3xl font-extrabold leading-[1.08] tracking-[-.045em] text-white sm:text-4xl lg:text-5xl">
            {displayNameLoading ? (
              <span aria-label="Loading display name" aria-busy="true" className="inline-block h-[.9em] w-40 animate-pulse rounded-md bg-white/20 align-baseline" />
            ) : isTeacher ? (
              <>Welcome back, {displayName}.</>
            ) : performancePending ? (
              <>Welcome back, {displayName}.</>
            ) : totalAnswered > 0 ? (
              <>Ready to continue learning, {displayName}?</>
            ) : (
              <>Big ideas start with one <span className="text-[#FFE08A]">question</span>, {displayName}.</>
            )}
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
            {isTeacher
              ? "Create a quiz or host a live session for your class."
              : "Join a live game or explore quizzes to get started."}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {isTeacher ? (
              <>
                <Link href={ROUTES.ROOM_CREATE} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-[var(--kyu-purple)] shadow-[0_4px_0_rgba(26,20,90,.18)] transition hover:bg-[var(--kyu-purple-hover)] hover:text-white hover:-translate-y-0.5 hover:shadow-[0_6px_0_rgba(26,20,90,.18)] active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-purple)]">
                  <KyuIcon name="play" className="h-4 w-4" /> Host a live game <KyuIcon name="arrowRight" className="h-4 w-4" />
                </Link>
                <Link href={ROUTES.CREATE} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <KyuIcon name="create" className="h-4 w-4" /> Create a quiz
                </Link>
              </>
            ) : (
              <>
                <button type="button" onClick={() => openModal("quickJoin")} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-[var(--kyu-purple)] shadow-[0_4px_0_rgba(26,20,90,.18)] transition hover:bg-[var(--kyu-purple-hover)] hover:text-white hover:-translate-y-0.5 hover:shadow-[0_6px_0_rgba(26,20,90,.18)] active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-purple)]">
                  <KyuIcon name="play" className="h-5 w-5" /> Join a live game <KyuIcon name="arrowRight" className="h-4 w-4" />
                </button>
                <Link href={ROUTES.LIBRARY} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  <KyuIcon name="book" className="h-4 w-4" /> Explore quizzes
                </Link>
              </>
            )}
          </div>
        </div>

        <aside className="dashboard-hero-aside relative flex min-h-[14rem] flex-col justify-between gap-7 overflow-hidden rounded-[1.5rem] border border-white/20 bg-white/10 p-6 backdrop-blur-sm sm:min-h-[16rem] sm:p-7" aria-label={isTeacher ? "Teaching workspace shortcuts" : "Learning encouragement"}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-extrabold uppercase tracking-[.12em] text-white/75">{isTeacher ? "Ready when you are" : "A little progress adds up"}</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--kyu-gold)] text-[var(--kyu-gold-ink)]"><KyuIcon name={isTeacher ? "trophy" : "lightbulb"} className="h-5 w-5" /></span>
          </div>
          <div className="relative">
            <div className="mb-3 flex items-end gap-2" aria-hidden="true">
              <span className="h-9 w-9 rotate-[-8deg] rounded-xl bg-[var(--kyu-teal)] shadow-[0_3px_0_rgba(0,0,0,.12)]" />
              <span className="h-14 w-9 rotate-[5deg] rounded-xl bg-[var(--kyu-gold)] shadow-[0_3px_0_rgba(0,0,0,.12)]" />
              <span className="h-11 w-9 rotate-[12deg] rounded-xl bg-[var(--kyu-coral)] shadow-[0_3px_0_rgba(0,0,0,.12)]" />
              <span className="ml-1 text-2xl font-black tracking-tight text-white/90">Kyu-R</span>
            </div>
            <p className="max-w-xs text-lg font-extrabold leading-snug text-white sm:text-xl">
              {isTeacher ? "Create and manage learning activities." : "Join a game or choose a quiz to practice."}
            </p>
            <p className="mt-2 text-xs leading-5 text-white/70">
              {isTeacher ? "Your teaching tools are available below." : "Your learning activities and progress are below."}
            </p>
          </div>
        </aside>
      </section>

      {checked && !allowed && (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-[#F7BE4A]/40 bg-[#F7BE4A]/15 px-4 py-3.5 text-[var(--kyu-ink)]">
          <KyuIcon name="warning" className="mt-0.5 h-5 w-5 shrink-0 text-[#946300]" />
          <div>
            <p className="text-sm font-bold">Access window closed</p>
            <p className="mt-0.5 text-sm text-[var(--kyu-muted)]">You can still browse quizzes.</p>
          </div>
        </div>
      )}

      {!isTeacher && (
        <section aria-label="Your learning overview" className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(17rem,.85fr)] lg:gap-6">
          <article aria-labelledby="dashboard-practice-heading" className="dashboard-feature-card flex min-w-0 flex-col rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--kyu-teal-soft)] text-[#145b46]"><KyuIcon name="lightbulb" className="h-5 w-5" /></span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[.1em] text-[var(--kyu-teal)]">Picked from your results</p>
                  <h2 id="dashboard-practice-heading" className="mt-1 text-lg font-extrabold text-[var(--kyu-ink)]">Your next practice</h2>
                </div>
              </div>
              <span className="rounded-full bg-[var(--kyu-teal-soft)] px-3 py-1 text-xs font-bold text-[#145b46]">Personalized</span>
            </div>

            {practiceFocus ? (
              <>
                <p className="mt-5 text-sm leading-6 text-[var(--kyu-muted)]">Your recorded results suggest another look at <strong className="text-[var(--kyu-ink)]">{practiceSubjectName}</strong>.</p>
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-[var(--color-bg-muted)] p-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--kyu-muted)]">Recorded accuracy</p>
                    <p className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--kyu-ink)]">{practiceAccuracyLabel}</p>
                  </div>
                  <p className="max-w-[15rem] text-xs leading-5 text-[var(--kyu-muted)]">Based on at least five recorded answers. Use this as a practice prompt, not a measure of your ability.</p>
                </div>
                {recommendedQuizLoading && <p role="status" className="mt-4 text-sm text-[var(--kyu-muted)]">Finding a published quiz in this subject…</p>}
                {!recommendedQuizLoading && recommendedQuizzes[0] && (
                  <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[var(--kyu-border)] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide text-[var(--kyu-muted)]">Suggested quiz</p>
                      <p className="mt-1 line-clamp-2 text-sm font-bold text-[var(--kyu-ink)]">{recommendedQuizzes[0].title || "Untitled quiz"}</p>
                    </div>
                    <Link href={ROUTES.QUIZ_DETAIL(recommendedQuizzes[0].id)} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--kyu-purple)] px-4 text-sm font-bold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2">Practice now <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
                  </div>
                )}
                {!recommendedQuizLoading && !recommendedQuizzes[0] && (
                  <div className="mt-4 rounded-xl border border-dashed border-[var(--kyu-border)] p-4">
                    <p className="text-sm text-[var(--kyu-muted)]">{recommendationFailed ? "We could not load a suggested quiz right now." : practiceSubjectId ? `No published quiz is available for ${practiceSubjectName} yet.` : `Look for ${practiceSubjectName} in the library.`}</p>
                    <Link href={ROUTES.LIBRARY} className="mt-2 inline-flex min-h-9 items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-bold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">Browse quizzes <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-5 flex flex-1 flex-col items-start justify-between gap-5">
                <p className="max-w-xl text-sm leading-6 text-[var(--kyu-muted)]">Complete a few quiz questions and your recorded results can help suggest a topic to revisit. For now, choose any quiz that interests you.</p>
                <Link href={ROUTES.LIBRARY} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--kyu-teal-soft)] px-4 text-sm font-bold text-[#145b46] transition hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">Find a quiz <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
              </div>
            )}
          </article>

          <article aria-labelledby="dashboard-progress-heading" aria-busy={performancePending} className="dashboard-feature-card flex min-w-0 flex-col rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-6 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"><KyuIcon name="performance" className="h-5 w-5" /></span>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.1em] text-[var(--kyu-purple)]">Your learning, at a glance</p>
                <h2 id="dashboard-progress-heading" className="mt-1 text-lg font-extrabold text-[var(--kyu-ink)]">Progress snapshot</h2>
              </div>
            </div>
            {performancePending ? (
              <p role="status" className="mt-6 text-sm text-[var(--kyu-muted)]">Loading your recorded progress…</p>
            ) : totalAnswered > 0 ? (
              <dl className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--kyu-card)] p-4"><dt className="text-xs font-semibold text-[var(--kyu-muted)]">Accuracy</dt><dd className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--kyu-purple)]">{progressAccuracy}</dd></div>
                <div className="rounded-xl bg-[var(--kyu-card)] p-4"><dt className="text-xs font-semibold text-[var(--kyu-muted)]">Answers recorded</dt><dd className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--kyu-ink)]">{totalAnswered.toLocaleString()}</dd></div>
                <p className="col-span-full text-xs leading-5 text-[var(--kyu-muted)]">{totalCorrect.toLocaleString()} correct answers in your recorded sessions.</p>
              </dl>
            ) : (
              <p className="mt-6 text-sm leading-6 text-[var(--kyu-muted)]">Your progress snapshot will appear after quiz answers are recorded.</p>
            )}
            <Link href={ROUTES.PERFORMANCE} className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-lg px-2 pt-4 text-sm font-bold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">View full progress <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
          </article>
        </section>
      )}

      <section aria-labelledby="dashboard-workspace-heading">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[.1em] text-[var(--kyu-purple)]">{isTeacher ? "TEACHING TOOLS" : "LEARNING TOOLS"}</p>
            <h2 id="dashboard-workspace-heading" className="text-2xl font-extrabold tracking-[-.035em] text-[var(--kyu-ink)]">{isTeacher ? "Teaching workspace" : "Learning tools"}</h2>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">{isTeacher ? "Create quizzes, host sessions, and browse content." : "Create something, explore a new topic, or check your progress."}</p>
          </div>
          {!isTeacher && <Link href={ROUTES.ROOM_CREATE} className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-sm font-bold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] sm:self-auto">Host a quiz <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <WorkspaceAction href={ROUTES.CREATE} title="Create a quiz" description={isTeacher ? "Prepare a quiz for your class." : "Build a quiz on any topic."} icon={<KyuIcon name="create" className="h-6 w-6" />} />
          {isTeacher ? (
            <WorkspaceAction href={ROUTES.ROOM_CREATE} title="Host a session" description="Start a live quiz with your class." icon={<KyuIcon name="trophy" className="h-6 w-6" />} />
          ) : (
            <WorkspaceAction href={ROUTES.LIBRARY} title="Quiz library" description="Find a quiz by subject." icon={<KyuIcon name="book" className="h-6 w-6" />} />
          )}
          {isTeacher ? (
            <WorkspaceAction href={ROUTES.LIBRARY} title="Browse quiz library" description="Find quizzes for your next session." icon={<KyuIcon name="book" className="h-6 w-6" />} />
          ) : (
            <WorkspaceAction href={ROUTES.PERFORMANCE} title="Your progress" description="Review your quiz results." icon={<KyuIcon name="performance" className="h-6 w-6" />} />
          )}
        </div>
      </section>

      <section aria-labelledby="dashboard-quizzes-heading">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[.1em] text-[var(--kyu-purple)]">Find your next challenge</p>
            <h2 id="dashboard-quizzes-heading" className="text-2xl font-extrabold tracking-[-.035em] text-[var(--kyu-ink)]">{isTeacher ? "Published quizzes" : "Explore quizzes"}</h2>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">{isTeacher ? "Find published content for your next teaching session." : "Browse available quizzes by topic."}</p>
          </div>
          <Link href={ROUTES.LIBRARY} className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-sm font-bold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] sm:self-auto">View all quizzes <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
        </div>
        <QuizGrid quizzes={quizzes} loading={loading} error={listError} onRetry={() => fetchQuizzes({ limit: 8, page: 1 })} emptyVariant="default" emptyMessage="No published quizzes are available. Try again later." className="dashboard-quiz-grid gap-5" />
      </section>

      <style jsx global>{`
        .dashboard-kyur { color:var(--kyu-ink); }
        .dashboard-hero {
          background:linear-gradient(118deg,var(--kyu-purple) 0%,color-mix(in srgb,var(--kyu-purple) 78%,var(--kyu-ink)) 100%);
          box-shadow:0 8px 0 color-mix(in srgb,var(--kyu-purple) 14%,transparent),0 20px 44px color-mix(in srgb,var(--kyu-purple) 14%,transparent);
        }
        .dashboard-hero--teacher { background:linear-gradient(118deg,color-mix(in srgb,var(--kyu-purple) 90%,var(--kyu-ink)),var(--kyu-purple) 68%,color-mix(in srgb,var(--kyu-coral) 35%,var(--kyu-purple))); }
        .dashboard-hero-aside { box-shadow:inset 0 1px 0 rgb(255 255 255 / 12%); gap:1.75rem; }
        .dashboard-feature-card,.dashboard-kyur .dashboard-workspace-action {
          border-color:var(--kyu-border)!important;
          border-radius:1.5rem!important;
          box-shadow:0 2px 0 color-mix(in srgb,var(--kyu-ink) 5%,transparent);
        }
        .dashboard-feature-card { background:var(--kyu-card)!important; padding:clamp(1.25rem,2.2vw,1.75rem)!important; }
        .dashboard-kyur .dashboard-workspace-action {
          min-height:11rem;
          background:var(--kyu-card)!important;
          color:var(--kyu-ink);
          transition:transform 160ms ease,border-color 160ms ease,box-shadow 160ms ease;
        }
        .dashboard-kyur .dashboard-workspace-action:hover {
          border-color:var(--kyu-purple)!important;
          transform:translateY(-2px);
          box-shadow:0 10px 26px color-mix(in srgb,var(--kyu-ink) 10%,transparent);
        }
        .dashboard-workspace-action:focus-visible { position:relative; z-index:1; }
        .dashboard-quiz-grid article { transition:border-color 180ms ease,box-shadow 180ms ease; }
        @media (hover:hover) and (pointer:fine) {
          .dashboard-quiz-grid article:hover { border-color:var(--kyu-purple); box-shadow:var(--shadow-card); }
        }
        @media (max-width: 639px) {
          .dashboard-hero { border-radius:1.5rem; padding:1.375rem; gap:1.75rem; }
          .dashboard-hero-aside { min-height:12rem; padding:1.25rem; }
          .dashboard-kyur .dashboard-workspace-action { min-height:10rem; padding:1.25rem; }
        }
        @media (prefers-reduced-motion:reduce) {
          .dashboard-kyur *,.dashboard-kyur *::before,.dashboard-kyur *::after { scroll-behavior:auto!important; animation:none!important; transition:none!important; }
        }
        :root[data-reduced-motion="true"] .dashboard-kyur *,:root[data-reduced-motion="true"] .dashboard-kyur *::before,:root[data-reduced-motion="true"] .dashboard-kyur *::after { animation:none!important; transition:none!important; }
      `}</style>
    </div>
  );

}

DashboardPage.layout = "main";
