import { useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "../store";
import QuizGrid from "../components/quiz/QuizGrid";
import Button from "../components/ui/Button";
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

function WorkspaceAction({ href, title, description, icon }) {
  return (
    <Link
      href={href}
      className="dashboard-workspace-action group flex min-h-[10.5rem] flex-col justify-between rounded-[1.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-5 transition-colors hover:bg-[var(--md-sys-color-surface-container-low)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
          {icon}
        </span>
        <span className="mt-1 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-1"><ArrowIcon /></span>
      </div>
      <span className="mt-7 block">
        <span className="block text-base font-semibold tracking-normal text-[var(--md-sys-color-on-surface)]">{title}</span>
        <span className="mt-1 block text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{description}</span>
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
    <div className="dashboard-md3 mx-auto w-full max-w-[96rem] space-y-10 pb-10 sm:space-y-12">
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.62fr)] lg:items-stretch">
        <div className="flex flex-col justify-center rounded-[1.75rem] bg-[var(--md-sys-color-surface-container-low)] px-6 py-8 sm:px-9 sm:py-10">
          <p className="mb-3 text-sm font-medium text-[var(--md-sys-color-primary)]">Your learning space</p>
          <h1 className="max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.035em] text-[var(--md-sys-color-on-surface)] sm:text-4xl">
            {displayNameLoading ? (
              <span aria-label="Loading display name" aria-busy="true" className="kyu-profile-skeleton inline-block h-[0.9em] w-40 translate-y-[0.04em] rounded-md align-baseline" />
            ) : (
              <>Welcome back, {displayName}.</>
            )}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base sm:leading-7">
            Pick up where you left off, explore a new topic, or create a quiz to share with others.
          </p>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-6 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
              <Icon className="h-5 w-5"><path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" /></Icon>
            </span>
            <div>
              <h2 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">Join a game</h2>
              <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Have a room code?</p>
            </div>
          </div>
          <p className="text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
            Enter a room and learn together with friends or classmates.
          </p>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={<ArrowIcon />}
            onClick={() => openModal("quickJoin")}
          >
            Enter room code
          </Button>
        </div>
      </section>

      {checked && !allowed && (
        <div role="status" className="flex items-start gap-3 rounded-2xl bg-[var(--md-sys-color-tertiary-container)] px-4 py-3.5 text-[var(--md-sys-color-on-tertiary-container)]">
          <Icon className="mt-0.5 h-5 w-5 shrink-0">
            <path d="M12 9v4m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </Icon>
          <div>
            <p className="text-sm font-semibold">Access window closed</p>
            <p className="mt-0.5 text-sm opacity-85">You can still browse quizzes.</p>
          </div>
        </div>
      )}

      <section aria-labelledby="dashboard-workspace-heading">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 id="dashboard-workspace-heading" className="text-2xl font-semibold tracking-[-0.025em] text-[var(--md-sys-color-on-surface)]">Your workspace</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Tools to create, discover, and keep track of your learning.</p>
          </div>
          <Link href={ROUTES.ROOM_CREATE} className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:self-auto">
            Host a game <ArrowIcon />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <WorkspaceAction
            href={ROUTES.CREATE}
            title="Create a quiz"
            description="Build a quiz from what you're learning."
            icon={<Icon className="h-6 w-6"><path d="M12 5v14M5 12h14" /></Icon>}
          />
          <WorkspaceAction
            href={ROUTES.LIBRARY}
            title="Quiz library"
            description="Browse topics and find something new to learn."
            icon={<Icon className="h-6 w-6"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 1 4 16.5v-11Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h5" /></Icon>}
          />
          <WorkspaceAction
            href={ROUTES.PERFORMANCE}
            title="Your progress"
            description="Review your results and see how you're improving."
            icon={<Icon className="h-6 w-6"><path d="M4 19V5M4 19h16" /><path d="m7 14 3-3 3 2 5-6" /></Icon>}
          />
        </div>
      </section>

      <section aria-labelledby="dashboard-quizzes-heading">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="dashboard-quizzes-heading" className="text-2xl font-semibold tracking-[-0.025em] text-[var(--md-sys-color-on-surface)]">Explore quizzes</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Find a topic that interests you and give it a try.</p>
          </div>
          <Link href={ROUTES.LIBRARY} className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-3 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:self-auto">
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
        .dashboard-md3 { color:var(--md-sys-color-on-surface); }
        .dashboard-workspace-action:focus-visible { position:relative; z-index:1; }
        .dashboard-quiz-grid article { transition:border-color 180ms ease,background-color 180ms ease; }
        @media (hover:hover) and (pointer:fine) {
          .dashboard-quiz-grid article:hover { border-color:var(--md-sys-color-outline); }
        }
        @media (prefers-reduced-motion:reduce) {
          .dashboard-workspace-action,.dashboard-quiz-grid article { transition:none!important; }
        }
        :root[data-reduced-motion="true"] .dashboard-workspace-action,
        :root[data-reduced-motion="true"] .dashboard-quiz-grid article { transition:none!important; }
      `}</style>
    </div>
  );
}

DashboardPage.layout = "main";
