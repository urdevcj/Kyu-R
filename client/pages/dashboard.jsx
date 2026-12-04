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

function DashboardLink({ href, icon, title, description }) {
  return (
    <Link
      href={href}
      className="dashboard-tool group flex min-w-0 items-center gap-3 border-b border-[var(--md-sys-color-outline-variant)] py-4 transition-colors hover:border-[var(--md-sys-color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-surface-container)] text-[var(--md-sys-color-primary)]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{title}</span>
        <span className="mt-0.5 block text-xs text-[var(--md-sys-color-on-surface-variant)]">{description}</span>
      </span>
      <span className="text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--md-sys-color-primary)]">
        <ArrowIcon />
      </span>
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
    <div className="dashboard-editorial mx-auto w-full max-w-[96rem] pb-8">
      <header className="dashboard-intro grid gap-8 border-b border-[var(--md-sys-color-outline-variant)] pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.42fr)] lg:items-end lg:gap-12">
        <div className="min-w-0">
          <p className="mb-4 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-[var(--md-sys-color-primary)]">KYU-R / DASHBOARD</p>
          <h1 className="max-w-3xl break-words text-3xl font-semibold leading-[1.12] tracking-[-0.045em] text-[var(--md-sys-color-on-surface)] sm:text-4xl lg:text-5xl">
            Good to see you,{" "}
            {displayNameLoading ? (
              <span aria-label="Loading display name" aria-busy="true" className="kyu-profile-skeleton inline-block h-[0.9em] w-36 translate-y-[0.04em] rounded-md align-baseline" />
            ) : (
              <span className="text-[var(--md-sys-color-primary)]">{displayName}</span>
            )}
            .
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
            A place to learn, make quizzes, and play with others. What would you like to do today?
          </p>
        </div>

        <div className="dashboard-primary-action flex flex-col gap-3 lg:items-start lg:pb-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-on-surface-variant)]">Ready when you are</p>
          <button
            type="button"
            onClick={() => openModal("quickJoin")}
            className="inline-flex min-h-12 w-full items-center justify-between gap-4 rounded-xl bg-[var(--md-sys-color-primary)] px-5 py-3 text-left text-sm font-semibold text-[var(--md-sys-color-on-primary)] transition-[filter,transform] hover:brightness-105 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] lg:max-w-sm"
          >
            <span className="flex items-center gap-3">
              <Icon><path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" /></Icon>
              Join a game
            </span>
            <ArrowIcon />
          </button>
          <Link
            href={ROUTES.ROOM_CREATE}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            Host your own game <ArrowIcon />
          </Link>
        </div>
      </header>

      {checked && !allowed && (
        <div role="status" className="my-6 flex items-start gap-3 border-l-2 border-[var(--md-sys-color-tertiary)] bg-[var(--md-sys-color-tertiary-container)]/45 px-4 py-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--md-sys-color-on-tertiary-container)]">
            <path d="M12 9v4m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </Icon>
          <div>
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-tertiary-container)]">Access window closed</p>
            <p className="mt-0.5 text-sm text-[var(--md-sys-color-on-tertiary-container)]/85">You can still browse quizzes.</p>
          </div>
        </div>
      )}

      <section aria-labelledby="dashboard-tools-heading" className="dashboard-tools-section grid gap-7 border-b border-[var(--md-sys-color-outline-variant)] py-8 lg:grid-cols-[minmax(12rem,0.34fr)_minmax(0,1fr)] lg:gap-12">
        <div>
          <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[var(--md-sys-color-primary)]">Explore</p>
          <h2 id="dashboard-tools-heading" className="text-xl font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Your workspace</h2>
          <p className="mt-2 max-w-xs text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">Pick up where you left off or start something new.</p>
        </div>
        <div className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
          <DashboardLink
            href={ROUTES.CREATE}
            title="Create a quiz"
            description="Build and share a quiz."
            icon={<Icon><path d="M12 5v14M5 12h14" /><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /></Icon>}
          />
          <DashboardLink
            href={ROUTES.LIBRARY}
            title="Quiz library"
            description="Browse topics and quizzes."
            icon={<Icon><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 1 4 16.5v-11Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h5" /></Icon>}
          />
          <DashboardLink
            href={ROUTES.PERFORMANCE}
            title="Your performance"
            description="Review results and progress."
            icon={<Icon><path d="M4 19V5M4 19h16" /><path d="m7 14 3-3 3 2 5-6" /></Icon>}
          />
        </div>
      </section>

      <section aria-labelledby="dashboard-quizzes-heading" className="dashboard-quizzes-section pt-8">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[var(--md-sys-color-primary)]">Discover</p>
            <h2 id="dashboard-quizzes-heading" className="text-xl font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">Explore quizzes</h2>
            <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">Find a topic that catches your interest.</p>
          </div>
          <Link
            href={ROUTES.LIBRARY}
            className="inline-flex min-h-10 items-center gap-2 self-start text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:self-auto"
          >
            View all quizzes <ArrowIcon />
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
        .dashboard-editorial {
          animation: dashboard-editorial-enter 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes dashboard-editorial-enter {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .dashboard-tool {
          -webkit-tap-highlight-color: transparent;
        }

        .dashboard-tool:focus-visible {
          border-radius: 0.5rem;
        }

        .dashboard-quiz-grid article {
          transition: border-color 180ms ease, background-color 180ms ease;
        }

        @media (hover: hover) and (pointer: fine) {
          .dashboard-quiz-grid article:hover {
            border-color: var(--md-sys-color-outline);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-editorial,
          .dashboard-tool,
          .dashboard-quiz-grid article {
            animation: none !important;
            transition: none !important;
          }
        }

        :root[data-reduced-motion="true"] .dashboard-editorial,
        :root[data-reduced-motion="true"] .dashboard-tool,
        :root[data-reduced-motion="true"] .dashboard-quiz-grid article {
          animation: none !important;
          transition: none !important;
        }
      `}</style>
    </div>
  );
}

DashboardPage.layout = "main";
