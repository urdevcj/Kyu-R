import { useEffect } from "react";
import Link from "next/link";
import PageHeader from "../components/layout/PageHeader";
import QuizGrid from "../components/quiz/QuizGrid";
import { useAuthStore } from "../store";
import { useModal } from "../hooks/useModal";
import { useQuizLibrary } from "../hooks/useQuizLibrary";
import { useScheduledAccess } from "../hooks/useScheduledAccess";
import { ROUTES } from "../utils/constants";

function ActionIcon({ children, className = "" }) {
  return (
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
        {children}
      </svg>
    </span>
  );
}

function QuickAction({ href, title, description, icon, tone = "brand" }) {
  const tones = {
    brand: "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]",
    blue: "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]",
    green: "bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]",
  };

  return (
    <Link
      href={href}
      className="group flex min-w-0 items-center gap-4 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 transition-colors duration-[var(--md-sys-motion-duration-short4)] hover:bg-[var(--md-sys-color-surface-container-low)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)]"
    >
      <ActionIcon className={tones[tone]}>{icon}</ActionIcon>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--color-text)]">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-[var(--color-text-muted)]">{description}</span>
      </span>
      <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 text-[var(--color-text-subtle)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--color-brand)]" aria-hidden="true">
        <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  );
}

export default function DashboardPage() {
  const { user, highestRole } = useAuthStore();
  const { openModal } = useModal();
  const { quizzes, loading, fetchQuizzes } = useQuizLibrary();
  const { allowed, checked } = useScheduledAccess();

  useEffect(() => {
    fetchQuizzes({ limit: 8, page: 1 });
  }, []);

  const displayName = user?.displayName?.trim() || "Player";
  const firstName = displayName.split(/\s+/)[0];
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="mx-auto w-full max-w-[90rem] space-y-8 pb-2">
      <section className="relative isolate overflow-hidden rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-7 text-[var(--md-sys-color-on-surface)] sm:px-8 sm:py-9 lg:px-10">
        <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full border-[2.25rem] border-[var(--md-sys-color-primary)]/[0.06]" />
        <div className="pointer-events-none absolute -bottom-32 right-1/4 -z-10 h-64 w-64 rounded-full bg-[var(--md-sys-color-primary)]/[0.07] blur-3xl" />
        <div className="relative flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--md-sys-color-primary-container)] px-3 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-primary-container)]">
              <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_0_0.1875rem_rgba(110,231,183,0.15)]" />
              Your learning space
            </div>
            <p className="text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">Welcome back,</p>
            <h1 className="mt-1 break-words md3-headline-large">
              {firstName}!
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              Ready for another round? Jump into a live game, challenge yourself with a quiz, or explore what others have created.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => openModal("quickJoin")}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-5 py-3 text-sm font-medium text-[var(--md-sys-color-on-primary)] shadow-[var(--md-sys-elevation-level1)] transition-shadow hover:shadow-[var(--md-sys-elevation-level2)]"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path d="M7 4.5 15 10l-8 5.5v-11Z" fill="currentColor" />
                </svg>
                Join a game
              </button>
              <Link
                href={ROUTES.ROOM_CREATE}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline)] px-5 py-3 text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08]"
              >
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                Host a game
              </Link>
            </div>
          </div>
          <div className="hidden shrink-0 items-center gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 pr-5 md:flex">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--md-sys-color-primary-container)] text-lg font-semibold text-[var(--md-sys-color-on-primary-container)]">{initial}</span>
            <span className="min-w-0">
              <span className="block max-w-40 truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{displayName}</span>
              <span className="mt-0.5 block text-xs capitalize text-[var(--md-sys-color-on-surface-variant)]">{highestRole || "Player"}</span>
            </span>
          </div>
        </div>
      </section>

      {checked && !allowed && (
        <div role="status" className="flex items-start gap-3 rounded-2xl border border-[var(--color-warning)]/40 bg-[var(--color-warning-bg)] px-4 py-4 sm:px-5">
          <ActionIcon className="h-9 w-9 rounded-lg bg-[var(--color-warning)]/10 text-[var(--color-warning)]">
            <path d="M12 9v4m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </ActionIcon>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--color-warning)]">Scheduled access is currently closed</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--color-text-muted)]">Quiz sessions are unavailable outside the platform's scheduled access window. You can still browse available content.</p>
          </div>
        </div>
      )}

      <section aria-labelledby="quick-actions-heading">
        <PageHeader
          title="Jump back in"
          description="Your most-used actions, right where you need them."
          className="mb-4"
        />
        <h2 id="quick-actions-heading" className="sr-only">Quick actions</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <QuickAction
            href={ROUTES.CREATE}
            title="Create a quiz"
            description="Build a quiz and share it with others."
            tone="brand"
            icon={<><path d="M12 5v14M5 12h14" /><path d="M4 3h16v18H4z" opacity=".0" /></>}
          />
          <QuickAction
            href={ROUTES.LIBRARY}
            title="Explore quiz library"
            description="Find quizzes by topic, subject, or language."
            tone="blue"
            icon={<><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 1 4 16.5v-11Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h5" /></>}
          />
          <QuickAction
            href={ROUTES.PERFORMANCE}
            title="View performance"
            description="Review your progress and past results."
            tone="green"
            icon={<><path d="M4 19V5M4 19h16" /><path d="m7 14 3-3 3 2 5-6" /></>}
          />
        </div>
      </section>

      <section aria-labelledby="recent-quizzes-heading">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--md-sys-color-primary)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />Keep learning</p>
            <h2 id="recent-quizzes-heading" className="mt-1 md3-headline-small text-[var(--md-sys-color-on-surface)]">Explore quizzes</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Pick up something new or continue exploring popular topics.</p>
          </div>
          <Link
            href={ROUTES.LIBRARY}
            className="inline-flex min-h-10 items-center gap-2 self-start rounded-full px-4 text-sm font-medium text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/[0.08] sm:self-auto"
          >
            Browse all quizzes
            <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
              <path d="M4 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>
        <QuizGrid
          quizzes={quizzes}
          loading={loading}
          emptyVariant="default"
          emptyMessage="There aren't any published quizzes to show yet. Visit the library again later, or create a quiz of your own."
        />
      </section>
    </div>
  );
}

DashboardPage.layout = "main";
