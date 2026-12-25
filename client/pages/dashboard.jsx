import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore, useUiStore } from "../store";
import { getMyPerformance, getMyWeakTopics } from "../services/performance.service";
import { getPublishedQuizzes } from "../services/quiz.service";
import { KyuIcon } from "../components/icons";
import QuizGrid from "../components/quiz/QuizGrid";
import Button from "../components/ui/Button";
import { useModal } from "../hooks/useModal";
import { useQuizLibrary } from "../hooks/useQuizLibrary";
import { useScheduledAccess } from "../hooks/useScheduledAccess";
import { ROUTES } from "../utils/constants";

function WorkspaceAction({ href, title, description, icon }) {
  return (
    <Link
      href={href}
      className="dashboard-workspace-action group flex min-h-[10.5rem] flex-col justify-between rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-5 transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--kyu-teal-soft)] text-[#145b46]">
          {icon}
        </span>
        <span className="mt-1 text-[var(--kyu-muted)] transition-transform group-hover:translate-x-1"><KyuIcon name="arrowRight" className="h-4 w-4" /></span>
      </div>
      <span className="mt-7 block">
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
      return () => { active = false; };
    }

    setRecommendedQuizLoading(true);
    setRecommendationFailed(false);
    getPublishedQuizzes({ subject: practiceSubjectId, page: 1, limit: 3 })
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
  }, [practiceSubjectId]);

  useEffect(() => {
    fetchQuizzes({ limit: 8, page: 1 });
  }, []);

  useEffect(() => {
    let active = true;
    setSummary(null);
    setWeakTopics([]);
    setPerformanceOwnerId(null);

    if (!userIdentity) {
      setPerformanceLoading(false);
      return () => { active = false; };
    }

    setPerformanceLoading(true);
    Promise.allSettled([getMyPerformance(), getMyWeakTopics()])
      .then(([summaryResult, topicsResult]) => {
        if (!active) return;
        if (summaryResult.status === "fulfilled") {
          const data = summaryResult.value;
          setSummary(data?.performance ?? data);
        } else {
          setSummary(null);
          toast?.error?.("Could not load your progress summary.");
        }
        if (topicsResult.status === "fulfilled") {
          setWeakTopics(Array.isArray(topicsResult.value?.topics) ? topicsResult.value.topics : []);
        } else {
          setWeakTopics([]);
          toast?.error?.("Could not load a practice topic suggestion.");
        }
      })
      .finally(() => {
        if (active) {
          setPerformanceOwnerId(userIdentity);
          setPerformanceLoading(false);
        }
      });

    return () => { active = false; };
  }, [userIdentity, toast]);

  return (
    <div className="dashboard-kyur mx-auto w-full max-w-[88rem] space-y-8 pb-10 sm:space-y-10">
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.62fr)] lg:items-stretch">
        <div className="flex flex-col justify-center rounded-[1.75rem] bg-[var(--color-bg-muted)] px-6 py-8 sm:px-9 sm:py-10">
          <p className="mb-3 text-sm font-medium text-[var(--kyu-purple)]">{isTeacher ? "YOUR TEACHING WORKSPACE" : "YOUR NEXT GOOD QUESTION"}</p>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.035em] text-[var(--kyu-ink)] sm:text-4xl">
            {displayNameLoading ? (
              <span aria-label="Loading display name" aria-busy="true" className="kyu-profile-skeleton inline-block h-[0.9em] w-40 translate-y-[0.04em] rounded-md align-baseline" />
            ) : (
              isTeacher
                ? <>Ready to lead a great quiz, {displayName}?</>
                : performancePending
                  ? <>Welcome back, {displayName}.</>
                  : totalAnswered > 0
                    ? <>Ready for a quick win, {displayName}?</>
                    : <>Start with something interesting, {displayName}.</>
            )}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--kyu-muted)] sm:text-base sm:leading-7">
            {isTeacher ? "Create a quiz, host a live session, or explore published learning content." : "Choose a short practice, join a game, or find a topic worth exploring."}
          </p>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-[1.75rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-6 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--kyu-purple-soft)] text-[#30278f]">
              <KyuIcon name="play" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--kyu-ink)]">Live quiz</h2>
              <p className="text-sm text-[var(--kyu-muted)]">{isTeacher ? "Host a session or join with a room code." : "Have a room code?"}</p>
            </div>
          </div>
          <p className="text-sm leading-6 text-[var(--kyu-muted)]">
            {isTeacher ? "Bring your class together for a focused, interactive quiz session." : "Enter a room and learn together with friends or classmates."}
          </p>
          <div className="mt-auto grid gap-2">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              rightIcon={<KyuIcon name="arrowRight" className="h-4 w-4" />}
              onClick={() => openModal("quickJoin")}
            >
              Join game
            </Button>
            <Link href={ROUTES.ROOM_CREATE} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-4 text-sm font-bold text-[var(--kyu-ink)] transition hover:border-[var(--kyu-purple)] hover:bg-[var(--kyu-purple-soft)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]">
              <KyuIcon name="trophy" className="h-4 w-4" /> Host a quiz
            </Link>
          </div>
        </div>
      </section>

      {checked && !allowed && (
        <div role="status" className="flex items-start gap-3 rounded-2xl bg-[#fff4d8] px-4 py-3.5 text-[#704900]">
          <KyuIcon name="warning" className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Access window closed</p>
            <p className="mt-0.5 text-sm opacity-85">You can still browse quizzes.</p>
          </div>
        </div>
      )}

      {!isTeacher && <section aria-label="Your next practice and progress" className="grid gap-4 lg:grid-cols-2">
        <article aria-labelledby="dashboard-practice-heading" className="flex min-w-0 flex-col rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--kyu-teal-soft)] text-[#145b46]">
              <KyuIcon name="lightbulb" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--kyu-purple)]">A GOOD NEXT STEP</p>
              <h2 id="dashboard-practice-heading" className="mt-1 text-lg font-semibold text-[var(--kyu-ink)]">Continue practice</h2>
            </div>
          </div>

          {practiceFocus ? (
            <div className="mt-5">
              <p className="text-sm leading-6 text-[var(--kyu-muted)]">
                Your recorded results suggest another look at <strong className="text-[var(--kyu-ink)]">{practiceSubjectName}</strong>.
              </p>
              <p className="mt-2 text-xs leading-5 text-[var(--kyu-muted)]">
                Recorded accuracy: <strong className="tabular-nums text-[var(--kyu-ink)]">{practiceAccuracyLabel}</strong>. Based on at least five recorded answers for this subject. Treat this as a practice prompt, not a measure of your ability.
              </p>
            </div>
          ) : (
            <p className="mt-5 text-sm leading-6 text-[var(--kyu-muted)]">
              Complete a few quiz questions to get a topic suggestion from your own recorded results. You can explore quizzes now.
            </p>
          )}

          {practiceFocus && recommendedQuizLoading && (
            <p role="status" className="mt-4 text-sm text-[var(--kyu-muted)]">Looking for a published quiz in this subject…</p>
          )}
          {practiceFocus && !recommendedQuizLoading && recommendedQuizzes[0] && (
            <div className="mt-4 rounded-xl bg-[var(--color-bg-muted)] p-4">
              <p className="text-xs font-medium text-[var(--kyu-muted)]">Suggested quiz</p>
              <p className="mt-1 line-clamp-2 text-sm font-semibold text-[var(--kyu-ink)]">{recommendedQuizzes[0].title || "Untitled quiz"}</p>
              <Link
                href={ROUTES.QUIZ_DETAIL(recommendedQuizzes[0].id)}
                className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full bg-[var(--kyu-purple)] px-4 text-sm font-semibold text-[#fff] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2"
              >
                View quiz <KyuIcon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
          )}
          {practiceFocus && !recommendedQuizLoading && !recommendedQuizzes[0] && (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--kyu-border)] px-4 py-3">
              <p className="text-sm text-[var(--kyu-muted)]">
                {recommendationFailed
                  ? "We could not load a suggested quiz right now."
                  : practiceSubjectId
                    ? `No published quiz is available for ${practiceSubjectName} yet.`
                    : `Look for ${practiceSubjectName} in the library.`}
              </p>
              <Link href={ROUTES.LIBRARY} className="mt-2 inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]">
                Browse quizzes <KyuIcon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
          )}
          {!practiceFocus && (
            <Link href={ROUTES.LIBRARY} className="mt-auto inline-flex min-h-10 w-fit items-center gap-2 pt-4 text-sm font-semibold text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]">
              Find your next quiz <KyuIcon name="arrowRight" className="h-4 w-4" />
            </Link>
          )}
        </article>

        <article aria-labelledby="dashboard-progress-heading" aria-busy={performancePending} className="flex min-w-0 flex-col rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--kyu-purple-soft)] text-[#30278f]">
              <KyuIcon name="performance" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--kyu-purple)]">Your learning</p>
              <h2 id="dashboard-progress-heading" className="mt-1 text-lg font-semibold text-[var(--kyu-ink)]">Progress snapshot</h2>
            </div>
          </div>

          {performancePending ? (
            <p role="status" className="mt-5 text-sm text-[var(--kyu-muted)]">Loading your progress…</p>
          ) : totalAnswered > 0 ? (
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--kyu-card)] p-4">
                <dt className="text-xs text-[var(--kyu-muted)]">Overall accuracy</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums text-[var(--kyu-purple)]">{progressAccuracy}</dd>
              </div>
              <div className="rounded-xl bg-[var(--kyu-card)] p-4">
                <dt className="text-xs text-[var(--kyu-muted)]">Answers recorded</dt>
                <dd className="mt-1 text-2xl font-bold tabular-nums text-[var(--kyu-ink)]">{totalAnswered.toLocaleString()}</dd>
              </div>
              <p className="col-span-full text-xs text-[var(--kyu-muted)]">{totalCorrect.toLocaleString()} correct answers in your recorded sessions.</p>
            </dl>
          ) : (
            <p className="mt-5 text-sm leading-6 text-[var(--kyu-muted)]">
              Your progress will appear after quiz answers are recorded.
            </p>
          )}

          <Link href={ROUTES.PERFORMANCE} className="mt-auto inline-flex min-h-10 w-fit items-center gap-2 pt-4 text-sm font-semibold text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)]">
            View performance <KyuIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        </article>
      </section>}

      <section aria-labelledby="dashboard-workspace-heading">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="dashboard-workspace-heading" className="text-2xl font-semibold tracking-[-0.025em] text-[var(--kyu-ink)]">{isTeacher ? "Teacher workspace" : "Make learning happen"}</h2>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">{isTeacher ? "Prepare your content, run a live session, and browse the quiz library." : "Create a quiz, host a game, or explore the library."}</p>
          </div>
          {!isTeacher && <Link href={ROUTES.ROOM_CREATE} className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple)]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] sm:self-auto">
            Host a quiz <KyuIcon name="arrowRight" className="h-4 w-4" />
          </Link>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <WorkspaceAction
            href={ROUTES.CREATE}
            title="Create a quiz"
            description={isTeacher ? "Build a quiz for your next class or session." : "Build a quiz from what you're learning."}
            icon={<KyuIcon name="create" className="h-6 w-6" />}
          />
          {isTeacher ? (
            <WorkspaceAction
              href={ROUTES.ROOM_CREATE}
              title="Host a live session"
              description="Choose a quiz and bring participants into a room."
              icon={<KyuIcon name="trophy" className="h-6 w-6" />}
            />
          ) : (
            <WorkspaceAction
              href={ROUTES.LIBRARY}
              title="Quiz library"
              description="Browse topics and find something new to learn."
              icon={<KyuIcon name="book" className="h-6 w-6" />}
            />
          )}
          {isTeacher ? (
            <WorkspaceAction
              href={ROUTES.LIBRARY}
              title="Browse quiz library"
              description="Explore published quizzes and find content for your sessions."
              icon={<KyuIcon name="book" className="h-6 w-6" />}
            />
          ) : (
            <WorkspaceAction
              href={ROUTES.PERFORMANCE}
              title="Your progress"
              description="Review your results and see how you're improving."
              icon={<KyuIcon name="performance" className="h-6 w-6" />}
            />
          )}
        </div>
      </section>

      <section aria-labelledby="dashboard-quizzes-heading">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="dashboard-quizzes-heading" className="text-2xl font-semibold tracking-[-0.025em] text-[var(--kyu-ink)]">{isTeacher ? "Explore published quizzes" : "Explore quizzes"}</h2>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">{isTeacher ? "Browse available content for your next teaching session." : "Browse quizzes by subject and choose what interests you."}</p>
          </div>
          <Link href={ROUTES.LIBRARY} className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple)]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] sm:self-auto">
            View all quizzes <KyuIcon name="arrowRight" className="h-4 w-4" />
          </Link>
        </div>
        <QuizGrid
          quizzes={quizzes}
          loading={loading}
          error={listError}
          onRetry={() => fetchQuizzes({ limit: 8, page: 1 })}
          emptyVariant="default"
          emptyMessage="No published quizzes are available right now. Try again later or create one."
          className="dashboard-quiz-grid gap-4"
        />
      </section>

      <style jsx global>{`
        .dashboard-kyur { color:var(--kyu-ink); }
        .dashboard-kyur > section:first-child > div:first-child {
          position:relative; overflow:hidden; isolation:isolate;
          border:1px solid var(--kyu-border);
          background:linear-gradient(125deg,var(--kyu-purple-soft),var(--kyu-card) 72%);
          border-radius:1.75rem;
        }
        .dashboard-kyur > section:first-child > div:first-child::after {
          content:""; position:absolute; z-index:-1; width:8rem; height:10rem;
          right:2rem; top:50%; transform:translateY(-50%) rotate(9deg);
          border:2px solid color-mix(in srgb,var(--kyu-purple) 28%,transparent);
          border-radius:1.1rem; background:color-mix(in srgb,var(--kyu-card) 65%,transparent);
          box-shadow:-.75rem .65rem 0 -1px var(--kyu-purple-soft),-1.5rem 1.25rem 0 -2px color-mix(in srgb,var(--kyu-purple) 20%,transparent);
          opacity:.65; pointer-events:none;
        }
        .dashboard-kyur article,.dashboard-kyur .dashboard-workspace-action {
          border-color:var(--kyu-border)!important; border-radius:1.25rem!important;
          box-shadow:var(--shadow-card);
        }
        .dashboard-kyur article { background:var(--kyu-card)!important; }
        .dashboard-kyur .dashboard-workspace-action {
          background:var(--kyu-card)!important; color:var(--kyu-ink);
          transition:transform 160ms ease,border-color 160ms ease,box-shadow 160ms ease;
        }
        .dashboard-kyur .dashboard-workspace-action:hover {
          border-color:var(--kyu-purple)!important; transform:translateY(-1px);
          box-shadow:0 8px 24px rgb(36 37 58 / 9%);
        }
        .dashboard-workspace-action:focus-visible { position:relative; z-index:1; }
        .dashboard-quiz-grid article { transition:border-color 180ms ease,background-color 180ms ease; }
        @media (hover:hover) and (pointer:fine) {
          .dashboard-quiz-grid article:hover { border-color:var(--kyu-purple); }
        }
        @media (max-width: 639px) {
          .dashboard-kyur > section:first-child > div:first-child::after { display:none; }
        }
        @media (prefers-reduced-motion:reduce) {
          .dashboard-workspace-action,.dashboard-quiz-grid article { transition:none!important; transform:none!important; }
        }
        :root[data-reduced-motion="true"] .dashboard-workspace-action,
        :root[data-reduced-motion="true"] .dashboard-quiz-grid article { transition:none!important; transform:none!important; }
      `}</style>
    </div>
  );
}

DashboardPage.layout = "main";
