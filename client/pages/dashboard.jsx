import { useEffect, useState } from "react";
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

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">{title}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Shortcut({ href, title, description, icon, tabIndex }) {
  return (
    <Link
      href={href}
      tabIndex={tabIndex}
      className="group flex min-h-[5.5rem] min-w-0 items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3.5 transition-[background-color,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] sm:p-4"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{description}</span>
      </span>
      <Icon className="h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--md-sys-color-primary)]">
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </Icon>
    </Link>
  );
}

export default function DashboardPage() {
  const [quickAccessOpen, setQuickAccessOpen] = useState(true);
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
    <div className="dashboard-motion mx-auto w-full max-w-[96rem] space-y-8 pb-6 sm:space-y-9">
      <section aria-labelledby="dashboard-welcome-title" className="dashboard-motion-item flex flex-col gap-2 border-b border-[var(--md-sys-color-outline-variant)] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Your space</p>
          <h1 id="dashboard-welcome-title" className="break-words tracking-tight text-[var(--md-sys-color-on-surface)]">
            <span className="text-2xl font-semibold sm:text-3xl">Welcome back, </span>
            {displayNameLoading ? (
              <span aria-label="Loading display name" aria-busy="true" className="kyu-profile-skeleton inline-block h-[1em] w-36 translate-y-[0.08em] rounded-md align-baseline text-2xl font-extrabold sm:text-3xl" />
            ) : (
              <span className="dashboard-display-name text-3xl sm:text-4xl">{displayName}</span>
            )}
            <span className="text-2xl font-semibold sm:text-3xl">!</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
            Play, create, or explore quizzes.
          </p>
        </div>
      </section>

      {checked && !allowed && (
        <div role="status" className="dashboard-motion-notice flex items-start gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-tertiary-container)] px-4 py-4 sm:px-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-on-tertiary-container)]/10 text-[var(--md-sys-color-on-tertiary-container)]">
            <Icon><path d="M12 9v4m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></Icon>
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-tertiary-container)]">Access window closed</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-tertiary-container)]/85">You can still browse quizzes.</p>
          </div>
        </div>
      )}

      <section aria-labelledby="dashboard-play-heading" className="dashboard-motion-item">
        <div className="mb-4 flex flex-col gap-1">
          <h2 id="dashboard-play-heading" className="text-lg font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">Play together</h2>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Join a room or host your own.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <article className="dashboard-play-card flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-[var(--md-sys-color-primary)]/25 bg-[var(--md-sys-color-primary-container)] p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex min-w-0 items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]">
                <Icon className="h-6 w-6"><path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" /></Icon>
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-[var(--md-sys-color-on-primary-container)]">Join a game</h3>
                <p className="mt-1 max-w-sm text-sm leading-relaxed text-[var(--md-sys-color-on-primary-container)]/80">Enter a room code or find a public room.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openModal("quickJoin")}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] shadow-sm transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-primary-container)]"
            >
              Join a room
              <Icon className="h-4 w-4"><path d="M5 12h14m-6-6 6 6-6 6" /></Icon>
            </button>
          </article>

          <article className="dashboard-play-card flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex min-w-0 items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
                <Icon className="h-6 w-6"><path d="M12 5v14M5 12h14" /></Icon>
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-[var(--md-sys-color-on-surface)]">Host a game</h3>
                <p className="mt-1 max-w-sm text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">Pick a quiz and invite others to play.</p>
              </div>
            </div>
            <Link
              href={ROUTES.ROOM_CREATE}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface-container-low)]"
            >
              Create a room
              <Icon className="h-4 w-4"><path d="M5 12h14m-6-6 6 6-6 6" /></Icon>
            </Link>
          </article>
        </div>
      </section>

      <section aria-labelledby="dashboard-shortcuts-heading" className="dashboard-motion-item">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 id="dashboard-shortcuts-heading" className="text-lg font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-xl">Quick access</h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">Your tools, all in one place.</p>
          </div>
          <button
            type="button"
            aria-expanded={quickAccessOpen}
            aria-controls="dashboard-shortcuts-content"
            onClick={() => setQuickAccessOpen((open) => !open)}
            className="dashboard-expand-toggle inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
          >
            <span>{quickAccessOpen ? "Collapse" : "Expand"}</span>
            <Icon className={`dashboard-expand-chevron h-4 w-4 ${quickAccessOpen ? "is-open" : ""}`}>
              <path d="m6 9 6 6 6-6" />
            </Icon>
          </button>
        </div>
        <div
          id="dashboard-shortcuts-content"
          className={`dashboard-expand-grid ${quickAccessOpen ? "is-open" : ""}`}
          aria-hidden={!quickAccessOpen}
        >
          <div className="dashboard-expand-inner">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <Shortcut
                href={ROUTES.CREATE}
                title="Create a quiz"
                description="Create and share your own quiz."
                icon={<Icon><path d="M12 5v14M5 12h14" /><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /></Icon>}
                tabIndex={quickAccessOpen ? undefined : -1}
              />
              <Shortcut
                href={ROUTES.LIBRARY}
                title="Quiz library"
                description="Find quizzes by topic."
                icon={<Icon><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 1 4 16.5v-11Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h5" /></Icon>}
                tabIndex={quickAccessOpen ? undefined : -1}
              />
              <Shortcut
                href={ROUTES.PERFORMANCE}
                title="Your performance"
                description="See your results and progress."
                icon={<Icon><path d="M4 19V5M4 19h16" /><path d="m7 14 3-3 3 2 5-6" /></Icon>}
                tabIndex={quickAccessOpen ? undefined : -1}
              />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="dashboard-quizzes-heading" className="dashboard-motion-item min-w-0">
        <SectionHeading
          title="Explore quizzes"
          description="Find something new to learn."
          action={
            <Link
              href={ROUTES.LIBRARY}
              className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:self-auto"
            >
              Browse library
              <Icon className="h-4 w-4"><path d="M5 12h14m-6-6 6 6-6 6" /></Icon>
            </Link>
          }
        />
        <h2 id="dashboard-quizzes-heading" className="sr-only">Explore quizzes</h2>
        <QuizGrid
          quizzes={quizzes}
          loading={loading}
          emptyVariant="default"
          emptyMessage="No published quizzes yet. Try again later or create one."
          className="dashboard-quiz-grid gap-4"
        />
      </section>
      <style jsx global>{`
        @keyframes dashboard-display-name-shine {
          0%, 12% { background-position: 100% 50%; }
          68%, 100% { background-position: 0% 50%; }
        }

        .dashboard-display-name {
          display: inline;
          color: var(--md-sys-color-primary);
          font-weight: 800;
          text-transform: uppercase;
          background-image: linear-gradient(
            108deg,
            var(--md-sys-color-primary) 0%,
            var(--md-sys-color-primary) 40%,
            color-mix(in srgb, var(--md-sys-color-primary) 24%, white) 45%,
            color-mix(in srgb, var(--md-sys-color-primary) 92%, white) 50%,
            color-mix(in srgb, var(--md-sys-color-primary) 24%, white) 55%,
            var(--md-sys-color-primary) 60%,
            var(--md-sys-color-primary) 100%
          );
          background-size: 260% 100%;
          background-position: 100% 50%;
          background-clip: text;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: dashboard-display-name-shine 3.4s ease-in-out infinite;
        }

        @keyframes dashboard-soft-enter {
          from { opacity: 0; transform: translate3d(0, 9px, 0); }
          to { opacity: 1; transform: none; }
        }

        .dashboard-motion-item,
        .dashboard-motion-notice {
          animation: dashboard-soft-enter 420ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .dashboard-motion > .dashboard-motion-item:nth-of-type(1) { animation-delay: 0ms; }
        .dashboard-motion > .dashboard-motion-item:nth-of-type(2) { animation-delay: 45ms; }
        .dashboard-motion > .dashboard-motion-item:nth-of-type(3) { animation-delay: 90ms; }
        .dashboard-motion > .dashboard-motion-item:nth-of-type(4) { animation-delay: 135ms; }
        .dashboard-motion-notice { animation-delay: 35ms; }

        .dashboard-quiz-grid > li {
          animation: dashboard-soft-enter 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .dashboard-quiz-grid > li:nth-child(1) { animation-delay: 120ms; }
        .dashboard-quiz-grid > li:nth-child(2) { animation-delay: 150ms; }
        .dashboard-quiz-grid > li:nth-child(3) { animation-delay: 180ms; }
        .dashboard-quiz-grid > li:nth-child(4) { animation-delay: 210ms; }
        .dashboard-quiz-grid > li:nth-child(n + 5) { animation-delay: 225ms; }

        /* Keep the disclosure control readable while a touch pointer is pressed. */
        .dashboard-motion .dashboard-expand-toggle:is(:hover, :active) {
          color: var(--md-sys-color-primary) !important;
        }

        .dashboard-motion .dashboard-expand-toggle:is(:hover, :active) :where(span, svg) {
          color: var(--md-sys-color-primary) !important;
        }

        .dashboard-expand-chevron {
          transform: rotate(0deg);
          transform-origin: center;
          transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        .dashboard-expand-chevron.is-open {
          transform: rotate(-260deg);
        }

        .dashboard-expand-grid {
          display: grid;
          grid-template-rows: 0fr;
          opacity: 0;
          transition:
            grid-template-rows 380ms cubic-bezier(0.22, 1, 0.36, 1),
            opacity 220ms ease;
          pointer-events: none;
        }

        .dashboard-expand-grid.is-open {
          grid-template-rows: 1fr;
          opacity: 1;
          pointer-events: auto;
        }

        .dashboard-expand-inner {
          min-height: 0;
          /* Reserve room for shortcut hover movement and keyboard focus rings. */
          padding: 6px;
          overflow: hidden;
          transform: translate3d(0, -5px, 0);
          transition: transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .dashboard-expand-grid.is-open .dashboard-expand-inner {
          transform: none;
        }

        .dashboard-play-card {
          transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .dashboard-quiz-grid article {
          transition:
            transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1),
            border-color 220ms ease,
            background-color 220ms ease;
        }

        .dashboard-motion a,
        .dashboard-motion button {
          -webkit-tap-highlight-color: transparent;
          transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
        }

        @media (hover: hover) and (pointer: fine) {
          .dashboard-play-card:hover {
            transform: translate3d(0, -2px, 0);
            box-shadow: var(--md-sys-elevation-level1);
          }

          .dashboard-quiz-grid article:hover {
            transform: translate3d(0, -3px, 0);
            box-shadow: var(--md-sys-elevation-level2);
          }
        }

        .dashboard-motion a:active,
        .dashboard-motion button:active,
        .dashboard-play-card:active,
        .dashboard-quiz-grid article:active {
          transform: scale(0.985);
          transition-duration: 110ms;
        }

        @media (prefers-reduced-motion: reduce) {
          .dashboard-display-name {
            animation: none;
            background-position: 50% 50%;
          }
          .dashboard-motion-item,
          .dashboard-motion-notice,
          .dashboard-quiz-grid > li {
            animation: none !important;
            opacity: 1;
            transform: none;
          }

          .dashboard-quiz-grid article,
          .dashboard-play-card,
          .dashboard-expand-grid,
          .dashboard-expand-inner,
          .dashboard-expand-chevron,
          .dashboard-motion a,
          .dashboard-motion button {
            transition: none !important;
          }

          .dashboard-motion a:active,
          .dashboard-motion button:active,
          .dashboard-play-card:active,
          .dashboard-quiz-grid article:active {
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}

DashboardPage.layout = "main";
