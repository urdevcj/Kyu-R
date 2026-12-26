import { useEffect, useMemo, useRef, useState } from "react";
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

function ActionCard({ href, title, description, icon, tone = "violet" }) {
  return (
    <Link
      href={href}
      className="dashboard-action group flex min-h-40 flex-col justify-between rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-5 transition sm:p-6"
    >
      <span className={`dashboard-action-icon dashboard-action-icon--${tone} flex h-12 w-12 items-center justify-center rounded-2xl`} aria-hidden="true">
        {icon}
      </span>
      <span className="mt-7 flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-base font-extrabold text-[var(--kyu-ink)]">{title}</span>
          <span className="mt-1 block text-sm leading-5 text-[var(--kyu-muted)]">{description}</span>
        </span>
        <KyuIcon name="arrowRight" className="mb-1 h-5 w-5 shrink-0 text-[var(--kyu-purple)] transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function SectionHeading({ eyebrow, title, description, href, linkLabel }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-extrabold uppercase tracking-[.1em] text-[var(--kyu-purple)]">{eyebrow}</p>}
        <h2 className="text-xl font-extrabold tracking-tight text-[var(--kyu-ink)] sm:text-2xl">{title}</h2>
        {description && <p className="mt-1 text-sm leading-6 text-[var(--kyu-muted)]">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="inline-flex min-h-10 w-fit items-center gap-2 rounded-full px-3 text-sm font-bold text-[var(--kyu-purple)] transition hover:bg-[var(--kyu-purple-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">
          {linkLabel || "View all"} <KyuIcon name="arrowRight" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { openModal } = useModal();
  const { toast } = useUiStore();
  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const isTeacher = useAuthStore((state) => state.roles.includes("Teacher"));
  const userIdentity = user?.uid || user?.id || null;
  const { allowed, checked } = useScheduledAccess();
  const { quizzes, listError, loading, fetchQuizzes } = useQuizLibrary();
  const fetchQuizzesRef = useRef(fetchQuizzes);
  fetchQuizzesRef.current = fetchQuizzes;

  const [summary, setSummary] = useState(null);
  const [weakTopics, setWeakTopics] = useState([]);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [performanceOwnerId, setPerformanceOwnerId] = useState(null);
  const [recommendedQuizzes, setRecommendedQuizzes] = useState([]);
  const [recommendedQuizLoading, setRecommendedQuizLoading] = useState(false);
  const [recommendationFailed, setRecommendationFailed] = useState(false);

  const databaseDisplayName = profile?.display_name || profile?.displayName;
  const displayName = databaseDisplayName || user?.displayName || "there";
  const displayNameLoading = authLoading && !databaseDisplayName;
  const personalDataReady = Boolean(userIdentity && performanceOwnerId === userIdentity);
  const personalSummary = personalDataReady ? summary : null;
  const personalWeakTopics = personalDataReady ? weakTopics : [];
  const performancePending = authLoading || (Boolean(userIdentity) && (!personalDataReady || performanceLoading));

  const practiceFocus = useMemo(() => (
    personalWeakTopics
      .filter((topic) => topic && topic.accuracy != null && topic.accuracy !== "" && Number.isFinite(Number(topic.accuracy)))
      .sort((left, right) => Number(left.accuracy) - Number(right.accuracy))[0] || null
  ), [personalWeakTopics]);
  const practiceSubjectId = practiceFocus?.subjectId || practiceFocus?.subject_id;
  const practiceSubjectName = practiceFocus?.subjectName || practiceFocus?.subject_name || practiceFocus?.subject || "this subject";
  const practiceAccuracy = practiceFocus ? Number(practiceFocus.accuracy) : null;
  const practiceAccuracyLabel = practiceAccuracy == null || !Number.isFinite(practiceAccuracy)
    ? null
    : `${practiceAccuracy.toFixed(practiceAccuracy % 1 === 0 ? 0 : 1)}%`;

  const totalAnswered = Number(personalSummary?.totalAnswered ?? personalSummary?.total_answered) || 0;
  const totalCorrect = Number(personalSummary?.totalCorrect ?? personalSummary?.total_correct) || 0;
  const rawAccuracy = personalSummary?.accuracy == null ? null : Number(personalSummary.accuracy);
  const progressAccuracy = rawAccuracy == null || !Number.isFinite(rawAccuracy)
    ? "—"
    : `${rawAccuracy.toFixed(rawAccuracy % 1 === 0 ? 0 : 1)}%`;

  useEffect(() => {
    let active = true;
    if (!userIdentity || isTeacher) {
      setSummary(null);
      setWeakTopics([]);
      setPerformanceOwnerId(null);
      setPerformanceLoading(false);
      return () => { active = false; };
    }

    setPerformanceLoading(true);
    setPerformanceOwnerId(null);
    Promise.allSettled([getMyPerformance(), getMyWeakTopics()])
      .then(([performanceResult, topicsResult]) => {
        if (!active) return;
        if (performanceResult.status === "fulfilled") {
          const result = performanceResult.value;
          setSummary(result?.performance ?? result?.summary ?? result?.data ?? result ?? null);
        } else {
          setSummary(null);
          toast?.error?.("Your progress could not be loaded right now.");
        }
        if (topicsResult.status === "fulfilled") {
          const result = topicsResult.value;
          const topics = result?.topics ?? result?.weakTopics ?? result?.weak_topics ?? result;
          setWeakTopics(Array.isArray(topics) ? topics : []);
        } else {
          setWeakTopics([]);
        }
        setPerformanceOwnerId(userIdentity);
      })
      .finally(() => {
        if (active) setPerformanceLoading(false);
      });

    return () => { active = false; };
  }, [userIdentity, isTeacher, toast]);

  useEffect(() => {
    let active = true;
    if (!practiceSubjectId || isTeacher) {
      setRecommendedQuizzes([]);
      setRecommendedQuizLoading(false);
      setRecommendationFailed(false);
      return () => { active = false; };
    }

    setRecommendedQuizLoading(true);
    setRecommendationFailed(false);
    getPublishedQuizzes({ subject: practiceSubjectId, limit: 1, page: 1 })
      .then((result) => {
        if (active) setRecommendedQuizzes(Array.isArray(result?.quizzes) ? result.quizzes : []);
      })
      .catch(() => {
        if (active) {
          setRecommendedQuizzes([]);
          setRecommendationFailed(true);
        }
      })
      .finally(() => {
        if (active) setRecommendedQuizLoading(false);
      });

    return () => { active = false; };
  }, [practiceSubjectId, isTeacher]);

  useEffect(() => {
    fetchQuizzesRef.current({ limit: 8, page: 1 });
  }, []);

  return (
    <main className="dashboard-kyur mx-auto w-full max-w-[88rem] space-y-8 pb-10 sm:space-y-10">
      <section
        aria-labelledby="dashboard-welcome-heading"
        className={`dashboard-hero dashboard-hero--${isTeacher ? "teacher" : "student"} relative isolate overflow-hidden rounded-[1.75rem] p-5 text-white sm:rounded-[2rem] sm:p-8 lg:p-10`}
      >
        <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[2.5rem] border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-32 right-[25%] -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
        <div className="relative grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(16rem,.75fr)] lg:items-center">
          <div className="min-w-0">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-extrabold tracking-wide text-white/90">
              <KyuIcon name={isTeacher ? "trophy" : "sparkles"} className="h-4 w-4" />
              {isTeacher ? "TEACHER HOME" : "YOUR LEARNING SPACE"}
            </p>
            <h1 id="dashboard-welcome-heading" className="max-w-2xl text-balance text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
              {displayNameLoading ? (
                <span aria-label="Loading display name" aria-busy="true" className="inline-block h-[.9em] w-40 animate-pulse rounded-md bg-white/20 align-baseline" />
              ) : isTeacher ? (
                <>Welcome back, {displayName}.</>
              ) : totalAnswered > 0 ? (
                <>Ready for your next challenge, {displayName}?</>
              ) : (
                <>Let’s make learning count, {displayName}.</>
              )}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
              {isTeacher
                ? "Create a quiz, host a live session, and keep your class moving."
                : "Pick up where you left off or discover something new to learn."}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {isTeacher ? (
                <>
                  <Link href={ROUTES.ROOM_CREATE} className="dashboard-primary-action inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-purple)]">
                    <KyuIcon name="play" className="h-4 w-4" /> Host a live game <KyuIcon name="arrowRight" className="h-4 w-4" />
                  </Link>
                  <Link href={ROUTES.CREATE} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    <KyuIcon name="create" className="h-4 w-4" /> Create a quiz
                  </Link>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => openModal("quickJoin")} className="dashboard-primary-action inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-extrabold text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-purple)]">
                    <KyuIcon name="play" className="h-5 w-5" /> Join a live game <KyuIcon name="arrowRight" className="h-4 w-4" />
                  </button>
                  <Link href={ROUTES.LIBRARY} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 text-sm font-bold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    <KyuIcon name="book" className="h-4 w-4" /> Explore quizzes
                  </Link>
                </>
              )}
            </div>
          </div>

          <aside className="dashboard-hero-aside relative flex min-h-48 flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm sm:p-6" aria-label={isTeacher ? "Teaching workspace" : "Learning progress"}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-extrabold uppercase tracking-[.1em] text-white/75">{isTeacher ? "Ready to teach" : "Your progress so far"}</span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white"><KyuIcon name={isTeacher ? "trophy" : "book"} className="h-5 w-5" /></span>
            </div>
            {isTeacher ? (
              <div>
                <p className="text-xl font-extrabold leading-snug sm:text-2xl">Make your next lesson interactive.</p>
                <p className="mt-2 text-sm leading-6 text-white/75">Your teaching tools are ready below.</p>
              </div>
            ) : performancePending ? (
              <p role="status" className="text-sm text-white/80">Loading your recorded progress…</p>
            ) : totalAnswered > 0 ? (
              <div>
                <div className="flex items-end justify-between gap-3">
                  <p className="text-4xl font-extrabold tabular-nums">{totalAnswered.toLocaleString()}</p>
                  <p className="pb-1 text-sm font-semibold text-white/75">answers recorded</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/20 pt-4">
                  <span className="text-sm text-white/75">Accuracy</span>
                  <span className="text-lg font-extrabold tabular-nums">{progressAccuracy}</span>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xl font-extrabold leading-snug sm:text-2xl">Every great result starts with one question.</p>
                <p className="mt-2 text-sm leading-6 text-white/75">Try a quiz to begin building your progress.</p>
              </div>
            )}
          </aside>
        </div>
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
        <section aria-label="Your learning overview" className="grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(17rem,.85fr)]">
          <article className="dashboard-panel flex min-w-0 flex-col rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-5 sm:p-6" aria-labelledby="dashboard-practice-heading">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"><KyuIcon name="lightbulb" className="h-5 w-5" /></span>
              <div>
                <p className="text-xs font-bold text-[var(--kyu-purple)]">BASED ON YOUR RESULTS</p>
                <h2 id="dashboard-practice-heading" className="mt-1 text-lg font-extrabold text-[var(--kyu-ink)]">Recommended practice</h2>
              </div>
            </div>
            {performancePending ? (
              <p role="status" className="mt-5 text-sm text-[var(--kyu-muted)]">Finding a useful next step…</p>
            ) : practiceFocus ? (
              <>
                <p className="mt-5 text-sm leading-6 text-[var(--kyu-muted)]">Spend a little more time with <strong className="text-[var(--kyu-ink)]">{practiceSubjectName}</strong>.</p>
                {practiceAccuracyLabel && <p className="mt-3 text-sm text-[var(--kyu-muted)]">Recorded accuracy: <strong className="text-[var(--kyu-ink)]">{practiceAccuracyLabel}</strong></p>}
                {recommendedQuizLoading ? (
                  <p role="status" className="mt-4 text-sm text-[var(--kyu-muted)]">Finding a quiz for this subject…</p>
                ) : recommendedQuizzes[0] ? (
                  <Link href={ROUTES.QUIZ_DETAIL(recommendedQuizzes[0].id)} className="mt-5 inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-xl bg-[var(--kyu-purple)] px-4 text-sm font-extrabold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2">
                    Practice now <KyuIcon name="arrowRight" className="h-4 w-4" />
                  </Link>
                ) : (
                  <div className="mt-4 rounded-xl bg-[var(--color-bg-muted)] p-4">
                    <p className="text-sm text-[var(--kyu-muted)]">{recommendationFailed ? "A suggested quiz could not be loaded." : `No published quiz is available for ${practiceSubjectName} yet.`}</p>
                    <Link href={ROUTES.LIBRARY} className="mt-2 inline-flex min-h-9 items-center gap-2 text-sm font-bold text-[var(--kyu-purple)]">Browse quizzes <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
                  </div>
                )}
              </>
            ) : (
              <div className="mt-5">
                <p className="text-sm leading-6 text-[var(--kyu-muted)]">After you complete a few quiz questions, your results can help suggest what to practice next.</p>
                <Link href={ROUTES.LIBRARY} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--kyu-purple-soft)] px-4 text-sm font-bold text-[var(--kyu-purple)] transition hover:bg-[var(--kyu-purple)] hover:text-white">Choose a quiz <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
              </div>
            )}
          </article>

          <article className="dashboard-panel rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-5 sm:p-6" aria-labelledby="dashboard-progress-heading" aria-busy={performancePending}>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]"><KyuIcon name="performance" className="h-5 w-5" /></span>
              <div>
                <p className="text-xs font-bold text-[var(--kyu-purple)]">KEEP AN EYE ON YOUR GROWTH</p>
                <h2 id="dashboard-progress-heading" className="mt-1 text-lg font-extrabold text-[var(--kyu-ink)]">Your progress</h2>
              </div>
            </div>
            {performancePending ? (
              <p role="status" className="mt-5 text-sm text-[var(--kyu-muted)]">Loading recorded results…</p>
            ) : totalAnswered > 0 ? (
              <dl className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[var(--color-bg-muted)] p-4"><dt className="text-xs font-semibold text-[var(--kyu-muted)]">Answers</dt><dd className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--kyu-ink)]">{totalAnswered.toLocaleString()}</dd></div>
                <div className="rounded-xl bg-[var(--color-bg-muted)] p-4"><dt className="text-xs font-semibold text-[var(--kyu-muted)]">Accuracy</dt><dd className="mt-1 text-2xl font-extrabold tabular-nums text-[var(--kyu-purple)]">{progressAccuracy}</dd></div>
              </dl>
            ) : (
              <p className="mt-5 text-sm leading-6 text-[var(--kyu-muted)]">Your recorded progress will appear here after your first quiz.</p>
            )}
            <Link href={ROUTES.PERFORMANCE} className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">View detailed progress <KyuIcon name="arrowRight" className="h-4 w-4" /></Link>
          </article>
        </section>
      )}

      <section aria-labelledby="dashboard-actions-heading">
        <SectionHeading
          eyebrow={isTeacher ? "TEACHING WORKSPACE" : "YOUR TOOLS"}
          title={isTeacher ? "What would you like to do?" : "Keep learning your way"}
          description={isTeacher ? "Everything you need to prepare and run a class activity." : "Choose a next step that works for you."}
          href={isTeacher ? ROUTES.LIBRARY : ROUTES.PERFORMANCE}
          linkLabel={isTeacher ? "Browse quizzes" : "View progress"}
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <ActionCard href={ROUTES.CREATE} title="Create a quiz" description={isTeacher ? "Prepare a quiz for your class." : "Build a quiz on a topic you know."} icon={<KyuIcon name="create" className="h-6 w-6" />} />
          {isTeacher ? (
            <ActionCard href={ROUTES.ROOM_CREATE} title="Host a live game" description="Start a quiz session with your class." icon={<KyuIcon name="trophy" className="h-6 w-6" />} tone="violet" />
          ) : (
            <ActionCard href={ROUTES.LIBRARY} title="Explore quizzes" description="Find something new to practice." icon={<KyuIcon name="book" className="h-6 w-6" />} tone="violet" />
          )}
          {isTeacher ? (
            <ActionCard href={ROUTES.LIBRARY} title="Browse quiz library" description="Find content for your next class." icon={<KyuIcon name="book" className="h-6 w-6" />} tone="coral" />
          ) : (
            <ActionCard href={ROUTES.PERFORMANCE} title="Review progress" description="See your recorded quiz results." icon={<KyuIcon name="performance" className="h-6 w-6" />} tone="coral" />
          )}
        </div>
      </section>

      <section aria-labelledby="dashboard-quizzes-heading">
        <SectionHeading
          eyebrow="DISCOVER"
          title={isTeacher ? "Published quizzes" : "Find your next quiz"}
          description={isTeacher ? "Choose a quiz to use in your next session." : "Explore quizzes and keep building your knowledge."}
          href={ROUTES.LIBRARY}
          linkLabel="View all quizzes"
        />
        <QuizGrid
          quizzes={quizzes}
          loading={loading}
          error={listError}
          onRetry={() => fetchQuizzes({ limit: 8, page: 1 })}
          emptyVariant="default"
          emptyMessage="There are no published quizzes to show right now."
          className="dashboard-quiz-grid gap-4"
        />
      </section>

      <style jsx global>{`
        .dashboard-kyur { color:var(--kyu-ink); }
        .dashboard-hero {
          background:linear-gradient(118deg,var(--kyu-purple) 0%,color-mix(in srgb,var(--kyu-purple) 78%,var(--kyu-ink)) 100%);
          box-shadow:0 5px 0 color-mix(in srgb,var(--kyu-purple) 12%,transparent),0 18px 40px color-mix(in srgb,var(--kyu-purple) 14%,transparent);
        }
        .dashboard-hero--teacher {
          background:linear-gradient(118deg,color-mix(in srgb,var(--kyu-purple) 90%,var(--kyu-ink)),var(--kyu-purple) 72%,color-mix(in srgb,var(--kyu-coral) 24%,var(--kyu-purple)));
        }
        .dashboard-hero-aside { box-shadow:inset 0 1px 0 rgb(255 255 255 / 12%); }
        .dashboard-primary-action { box-shadow:0 4px 0 rgb(31 22 91 / 18%); transition:transform 150ms ease,box-shadow 150ms ease,background-color 150ms ease; }
        .dashboard-primary-action:hover { transform:translateY(-1px); box-shadow:0 5px 0 rgb(31 22 91 / 18%); }
        .dashboard-primary-action:active { transform:translateY(2px); box-shadow:0 1px 0 rgb(31 22 91 / 18%); }
        .dashboard-panel,.dashboard-action {
          box-shadow:0 2px 0 color-mix(in srgb,var(--kyu-ink) 5%,transparent);
        }
        .dashboard-action { transition:transform 160ms ease,border-color 160ms ease,box-shadow 160ms ease; }
        .dashboard-action:hover {
          border-color:var(--kyu-purple);
          transform:translateY(-2px);
          box-shadow:0 10px 24px color-mix(in srgb,var(--kyu-ink) 9%,transparent);
        }
        .dashboard-action:active { transform:translateY(0) scale(.99); }
        .dashboard-action-icon--violet { background:var(--kyu-purple-soft); color:var(--kyu-purple); }
        .dashboard-action-icon--gold { background:var(--kyu-gold); color:var(--kyu-gold-ink); }
        .dashboard-action-icon--coral { background:var(--kyu-coral-soft); color:var(--kyu-error); }
        .dashboard-quiz-grid article { transition:border-color 180ms ease,box-shadow 180ms ease; }
        @media (hover:hover) and (pointer:fine) {
          .dashboard-quiz-grid article:hover { border-color:var(--kyu-purple); box-shadow:var(--shadow-card); }
        }
        @media (prefers-reduced-motion:reduce) {
          .dashboard-kyur *,.dashboard-kyur *::before,.dashboard-kyur *::after { scroll-behavior:auto!important; animation:none!important; transition:none!important; }
        }
        :root[data-reduced-motion="true"] .dashboard-kyur *,:root[data-reduced-motion="true"] .dashboard-kyur *::before,:root[data-reduced-motion="true"] .dashboard-kyur *::after { animation:none!important; transition:none!important; }
      `}</style>
    </main>
  );
}

DashboardPage.layout = "main";
