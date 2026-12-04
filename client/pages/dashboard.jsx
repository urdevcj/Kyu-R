import { useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "../store";
import QuizGrid from "../components/quiz/QuizGrid";
import { useModal } from "../hooks/useModal";
import { useQuizLibrary } from "../hooks/useQuizLibrary";
import { useScheduledAccess } from "../hooks/useScheduledAccess";
import { ROUTES } from "../utils/constants";

function Icon({ children, className = "h-5 w-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

function ArrowIcon() {
  return <Icon className="h-4 w-4"><path d="M5 12h14m-6-6 6 6-6 6" /></Icon>;
}

function WorkspaceAction({ href, number, title, description, icon }) {
  return (
    <Link
      href={href}
      className="dashboard-action group relative flex min-h-[9.5rem] flex-col justify-between overflow-hidden border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-5 transition-colors hover:border-[var(--md-sys-color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-10 w-10 items-center justify-center bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
          {icon}
        </span>
        <span className="font-mono text-xs text-[var(--md-sys-color-on-surface-variant)]">{number}</span>
      </div>
      <div className="mt-7 flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-base font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]">{title}</span>
          <span className="mt-1 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{description}</span>
        </span>
        <span className="shrink-0 text-[var(--md-sys-color-primary)] transition-transform group-hover:translate-x-1"><ArrowIcon /></span>
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const { openModal } = useModal();
  const { quizzes, loading, fetchQuizzes } = useQuizLibrary();
  const { allowed, checked } = useScheduledAccess();
  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.loading);
  const databaseDisplayName = profile?.display_name || profile?.displayName;
  const displayName = databaseDisplayName || user?.displayName || "there";
  const displayNameLoading = authLoading && !databaseDisplayName;

  useEffect(() => {
    fetchQuizzes({ limit: 8, page: 1 });
  }, []);

  return (
    <div className="dashboard-v2 mx-auto w-full max-w-[96rem] pb-10">
      <section className="dashboard-hero relative isolate overflow-hidden bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
        <div className="dashboard-hero-pattern pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
        <div className="grid min-h-[19rem] lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.48fr)]">
          <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-10">
            <div>
              <p className="mb-5 flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.2em] opacity-75">
                <span className="h-1.5 w-1.5 bg-current" />
                Your Kyu-R space
              </p>
              <h1 className="max-w-2xl break-words text-4xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-5xl lg:text-[3.65rem]">
                {displayNameLoading ? (
                  <span aria-label="Loading display name" aria-busy="true" className="kyu-profile-skeleton inline-block h-[0.9em] w-40 translate-y-[0.04em] rounded-md align-baseline" />
                ) : (
                  <>Welcome back, <span className="underline decoration-[var(--md-sys-color-primary)] decoration-[0.12em] underline-offset-[0.16em]">{displayName}</span></>
                )}
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 opacity-80 sm:text-base">
                Make something worth playing. Find a quiz, challenge your friends, or build one of your own.
              </p>
            </div>
            <p className="mt-9 text-[0.65rem] font-semibold uppercase tracking-[0.18em] opacity-60">Learn together. Play smarter.</p>
          </div>

          <div className="dashboard-play-panel relative flex flex-col justify-between bg-[var(--md-sys-color-primary)] p-6 text-[var(--md-sys-color-on-primary)] sm:p-8 lg:p-9">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.18em] opacity-75">Ready to play?</span>
              <span className="font-mono text-xs opacity-65">01 / PLAY</span>
            </div>
            <div className="py-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center border border-[color-mix(in_srgb,var(--md-sys-color-on-primary)_35%,transparent)]">
                <Icon className="h-6 w-6"><path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" /></Icon>
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Jump into a game.</h2>
              <p className="mt-2 max-w-xs text-sm leading-6 opacity-75">Got a room code? Join your friends and get started.</p>
            </div>
            <button
              type="button"
              onClick={() => openModal("quickJoin")}
              className="inline-flex min-h-12 w-full items-center justify-between gap-4 bg-[var(--md-sys-color-on-primary)] px-4 py-3 text-left text-sm font-bold text-[var(--md-sys-color-primary)] transition-[filter,transform] hover:brightness-95 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-on-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-primary)]"
            >
              Join a game <ArrowIcon />
            </button>
          </div>
        </div>
      </section>

      {checked && !allowed && (
        <div role="status" className="mt-6 flex items-start gap-3 border-l-2 border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/45 px-4 py-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--md-sys-color-on-tertiary-container)]">
            <path d="M12 9v4m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </Icon>
          <div>
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-tertiary-container)]">Access window closed</p>
            <p className="mt-0.5 text-sm text-[var(--md-sys-color-on-tertiary-container)]/85">You can still browse quizzes.</p>
          </div>
        </div>
      )}

      <section aria-labelledby="dashboard-workspace-heading" className="pt-10 sm:pt-12">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[var(--md-sys-color-primary)]">Make your move / 02</p>
            <h2 id="dashboard-workspace-heading" className="text-2xl font-semibold tracking-[-0.04em] text-[var(--md-sys-color-on-surface)] sm:text-3xl">Your workspace</h2>
          </div>
          <Link href={ROUTES.ROOM_CREATE} className="inline-flex min-h-10 items-center gap-2 self-start text-sm font-semibold text-[var(--md-sys-color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:self-auto">
            Host a game <ArrowIcon />
          </Link>
        </div>
        <div className="grid border-l border-t border-[var(--md-sys-color-outline-variant)] sm:grid-cols-2 xl:grid-cols-3">
          <WorkspaceAction
            href={ROUTES.CREATE}
            number="A / CREATE"
            title="Build a quiz"
            description="Turn what you know into a challenge."
            icon={<Icon><path d="M12 5v14M5 12h14" /></Icon>}
          />
          <WorkspaceAction
            href={ROUTES.LIBRARY}
            number="B / DISCOVER"
            title="Browse the library"
            description="Find a topic and test your knowledge."
            icon={<Icon><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 1 4 16.5v-11Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h5" /></Icon>}
          />
          <WorkspaceAction
            href={ROUTES.PERFORMANCE}
            number="C / PROGRESS"
            title="See your progress"
            description="Look back at your results and growth."
            icon={<Icon><path d="M4 19V5M4 19h16" /><path d="m7 14 3-3 3 2 5-6" /></Icon>}
          />
        </div>
      </section>

      <section aria-labelledby="dashboard-quizzes-heading" className="pt-11 sm:pt-14">
        <div className="mb-6 flex flex-col gap-3 border-b border-[var(--md-sys-color-outline-variant)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-[var(--md-sys-color-primary)]">Find your next challenge / 03</p>
            <h2 id="dashboard-quizzes-heading" className="text-2xl font-semibold tracking-[-0.04em] text-[var(--md-sys-color-on-surface)] sm:text-3xl">Explore quizzes</h2>
            <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">A new topic is one good question away.</p>
          </div>
          <Link href={ROUTES.LIBRARY} className="inline-flex min-h-10 items-center gap-2 self-start text-sm font-semibold text-[var(--md-sys-color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:self-auto">
            See all quizzes <ArrowIcon />
          </Link>
        </div>
        <QuizGrid
          quizzes={quizzes}
          loading={loading}
          emptyVariant="default"
          emptyMessage="No published quizzes yet. Try again later or create one."
          className="dashboard-quiz-grid gap-4"
        />
      </section>

      <style jsx global>{`
        .dashboard-v2 { animation: dashboard-v2-enter 320ms cubic-bezier(0.22, 1, 0.36, 1) both; }
        .dashboard-hero-pattern {
          background-image: linear-gradient(color-mix(in srgb,var(--md-sys-color-on-primary-container) 5%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--md-sys-color-on-primary-container) 5%,transparent) 1px,transparent 1px);
          background-size: 34px 34px;
          mask-image: linear-gradient(110deg,#000 0%,#000 40%,transparent 88%);
        }
        .dashboard-play-panel::before {
          position:absolute; inset:0 auto 0 0; width:3px; content:""; background:var(--md-sys-color-on-primary); opacity:.35;
        }
        .dashboard-action { border-top:0; border-left:0; }
        .dashboard-action:focus-visible { position:relative; z-index:1; }
        .dashboard-quiz-grid article { transition:border-color 180ms ease,background-color 180ms ease; }
        @media (hover:hover) and (pointer:fine) {
          .dashboard-quiz-grid article:hover { border-color:var(--md-sys-color-outline); }
        }
        @keyframes dashboard-v2-enter { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
        @media (prefers-reduced-motion:reduce) {
          .dashboard-v2,.dashboard-action,.dashboard-quiz-grid article { animation:none!important; transition:none!important; }
        }
        :root[data-reduced-motion="true"] .dashboard-v2,:root[data-reduced-motion="true"] .dashboard-action,:root[data-reduced-motion="true"] .dashboard-quiz-grid article { animation:none!important; transition:none!important; }
        @media (max-width:639px) {
          .dashboard-hero h1 { font-size:clamp(2.35rem,11vw,3.2rem); }
          .dashboard-action { min-height:8.75rem; padding:1.1rem; }
        }
      `}</style>
    </div>
  );
}

DashboardPage.layout = "main";
