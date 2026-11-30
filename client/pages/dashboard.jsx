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
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {children}
    </svg>
  );
}

function QuickAction({ href, title, description, icon, tone = "primary" }) {
  const tones = {
    primary: "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]",
    secondary: "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]",
    tertiary: "bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]",
  };

  return (
    <Link
      href={href}
      className="group flex min-h-28 min-w-0 items-start gap-4 rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 transition-[background-color,border-color,transform] duration-[var(--md-sys-motion-duration-short4)] hover:-translate-y-0.5 hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] sm:p-5"
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tones[tone]}`}>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)] sm:text-sm">{description}</span>
      </span>
      <Icon className="mt-1 h-4 w-4 shrink-0 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--md-sys-color-primary)]">
        <path d="M5 12h14m-6-6 6 6-6 6" />
      </Icon>
    </Link>
  );
}

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">{eyebrow}</p>}
        <h2 className="md3-headline-small text-[var(--md-sys-color-on-surface)]">{title}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export default function DashboardPage() {
  const { openModal } = useModal();
  const { quizzes, loading, fetchQuizzes } = useQuizLibrary();
  const { allowed, checked } = useScheduledAccess();
  const profile = useAuthStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);
  const displayName = profile?.display_name || profile?.displayName || user?.displayName || "there";

  useEffect(() => {
    fetchQuizzes({ limit: 8, page: 1 });
  }, []);

  return (
    <div className="mx-auto w-full max-w-[96rem] space-y-8 pb-6 sm:space-y-10">
      <section aria-labelledby="dashboard-hero-title" className="relative isolate overflow-clip rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]">
        <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-[var(--md-sys-color-primary)]/[0.09] blur-3xl sm:-right-8 sm:h-96 sm:w-96" />
        <div className="pointer-events-none absolute bottom-[-7rem] right-[22%] -z-10 h-56 w-56 rounded-full bg-[var(--md-sys-color-tertiary)]/[0.08] blur-3xl" />
        <div className="grid min-w-0 grid-cols-1 items-center gap-6 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10 lg:px-12 lg:py-9">
          <div className="min-w-0 max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]/80 px-3 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-primary)]" />
              Your learning space
            </div>
            <p className="text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">Welcome back, {displayName}</p>
            <h1 id="dashboard-hero-title" className="mt-2 max-w-2xl break-words font-display text-3xl font-semibold leading-[1.08] tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl lg:text-[clamp(3rem,4.4vw,4rem)]">
              Make today a little more{" "}
              <span className="kyu-hero-word-rotator text-[var(--md-sys-color-primary)]">
                <span className="sr-only">meaningful.</span>
                {["meaningful", "creative", "curious", "confident", "inspiring", "capable", "connected", "thoughtful", "brilliant", "adventurous", "resourceful", "unstoppable"].map((word, index) => (
                  <span key={word} style={{ "--kyu-word-index": index }} aria-hidden="true">{word}.</span>
                ))}
              </span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base sm:leading-7">
              Learn something new, challenge your knowledge, or bring people together for a game.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => openModal("quickJoin")}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-6 py-3 text-sm font-semibold text-[var(--md-sys-color-on-primary)] shadow-[var(--md-sys-elevation-level1)] transition-[box-shadow,background-color] hover:bg-[var(--md-sys-color-primary)]/90 hover:shadow-[var(--md-sys-elevation-level2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
              >
                <Icon><path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="none" /></Icon>
                Join a game
              </button>
              <Link
                href={ROUTES.ROOM_CREATE}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)]/70 px-6 py-3 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
              >
                <Icon><path d="M12 5v14M5 12h14" /></Icon>
                Host a game
              </Link>
            </div>
          </div>
          <div className="hidden min-w-0 flex-col items-center justify-center lg:flex" aria-hidden="true">
            <div className="relative flex aspect-square w-[clamp(9rem,16vw,13rem)] items-center justify-center rounded-[2.5rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]/75 shadow-[var(--md-sys-elevation-level1)]">
              <div className="absolute inset-[12%] rounded-[2rem] border border-[var(--md-sys-color-primary)]/20" />
              <div className="flex h-[42%] w-[42%] items-center justify-center rounded-[1.5rem] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                <Icon className="h-12 w-12"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></Icon>
              </div>
              <span className="absolute right-[10%] top-[15%] h-3 w-3 rounded-full bg-[var(--md-sys-color-tertiary)]" />
              <span className="absolute bottom-[15%] left-[12%] h-2.5 w-2.5 rounded-full bg-[var(--md-sys-color-secondary)]" />
            </div>
          </div>
        </div>
      </section>

      {checked && !allowed && (
        <div role="status" className="flex items-start gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-tertiary-container)] px-4 py-4 sm:px-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-on-tertiary-container)]/10 text-[var(--md-sys-color-on-tertiary-container)]">
            <Icon><path d="M12 9v4m0 3h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /></Icon>
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-tertiary-container)]">Scheduled access is currently closed</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-tertiary-container)]/85">Quiz sessions are unavailable outside the platform's scheduled access window. You can still browse available content.</p>
          </div>
        </div>
      )}

      <section aria-labelledby="dashboard-actions-heading">
        <SectionHeading
          eyebrow="Make a move"
          title="Your shortcuts"
          description="The things you come here to do, one tap away."
        />
        <h2 id="dashboard-actions-heading" className="sr-only">Your shortcuts</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <QuickAction
            href={ROUTES.CREATE}
            title="Create a quiz"
            description="Turn what you know into a quiz others can play."
            tone="primary"
            icon={<Icon><path d="M12 5v14M5 12h14" /><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /></Icon>}
          />
          <QuickAction
            href={ROUTES.LIBRARY}
            title="Explore the library"
            description="Find a quiz that matches your interests."
            tone="secondary"
            icon={<Icon><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 1 4 16.5v-11Z" /><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h5" /></Icon>}
          />
          <QuickAction
            href={ROUTES.PERFORMANCE}
            title="Check your performance"
            description="Look back at your sessions and progress."
            tone="tertiary"
            icon={<Icon><path d="M4 19V5M4 19h16" /><path d="m7 14 3-3 3 2 5-6" /></Icon>}
          />
        </div>
      </section>

      <section aria-labelledby="recent-quizzes-heading">
        <SectionHeading
          eyebrow="A place to start"
          title="Explore quizzes"
          description="Discover something new or find a topic worth revisiting."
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
        <h2 id="recent-quizzes-heading" className="sr-only">Explore quizzes</h2>
        <QuizGrid
          quizzes={quizzes}
          loading={loading}
          emptyVariant="default"
          emptyMessage="There aren't any published quizzes to show yet. Visit the library again later, or create a quiz of your own."
          className="gap-4"
        />
      </section>
    </div>
  );
}

DashboardPage.layout = "main";
