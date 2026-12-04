import Link from "next/link";
import CreateRoomForm from "../../components/room/CreateRoomForm";

const STEPS = [
  {
    number: "01",
    title: "Choose your quiz",
    description: "Pick one of your published quizzes to play with the room.",
  },
  {
    number: "02",
    title: "Set the format",
    description: "Choose the game mode, visibility, and player limit.",
  },
  {
    number: "03",
    title: "Invite your players",
    description: "Create the room, then share its six-digit code.",
  },
];

function StepItem({ number, title, description, last = false }) {
  return (
    <li className="relative flex gap-3">
      {!last && (
        <span
          aria-hidden="true"
          className="absolute left-[1.0625rem] top-10 h-[calc(100%-1.5rem)] w-px bg-[var(--md-sys-color-outline-variant)]"
        />
      )}
      <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-secondary-container)]">
        {number}
      </span>
      <div className="min-w-0 pb-5">
        <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
          {title}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          {description}
        </p>
      </div>
    </li>
  );
}

export default function CreateRoomPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 pb-8 sm:space-y-8">
      <header className="relative isolate overflow-hidden rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-[var(--md-sys-color-primary-container)] opacity-60 blur-3xl"
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-7 items-center gap-2 rounded-full bg-[var(--md-sys-color-secondary-container)] px-3 text-xs font-semibold text-[var(--md-sys-color-on-secondary-container)]">
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            MULTIPLAYER
          </span>
          <span className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Room setup
          </span>
        </div>
        <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl">
          Bring your group together.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          Choose a published quiz, set up the room, and share its code.
        </p>
      </header>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] lg:gap-6">
        <section
          aria-labelledby="room-setup-heading"
          className="min-w-0 rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-6 lg:p-7"
        >
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--md-sys-color-primary)]">
                Configure session
              </p>
              <h2
                id="room-setup-heading"
                className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl"
              >
                Create your room
              </h2>
              <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                The room is created after confirmation.
              </p>
            </div>
            <span className="inline-flex min-h-8 items-center rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              3 steps
            </span>
          </div>
          <CreateRoomForm />
        </section>

        <aside className="grid min-w-0 gap-4 lg:sticky lg:top-6">
          <section className="rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-5 sm:p-6">
            <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
              <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
                <path d="M12 3v18m9-9H3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="font-display text-lg font-semibold text-[var(--md-sys-color-on-surface)]">
              How it works
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              Set up, then host.
            </p>
            <ol className="mt-6">
              {STEPS.map((step, index) => (
                <StepItem key={step.number} {...step} last={index === STEPS.length - 1} />
              ))}
            </ol>
          </section>

          <section className="rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Playing on the same Wi-Fi?</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">Use a dedicated local server for multiplayer gameplay, with cloud sign-in and result saving.</p>
            <Link href="/room/lan" className="mt-3 inline-flex min-h-10 items-center rounded-full bg-[var(--md-sys-color-secondary-container)] px-4 text-sm font-semibold text-[var(--md-sys-color-on-secondary-container)]">Open LAN multiplayer</Link>
          </section>

          <section className="flex items-start gap-3 rounded-[var(--md-sys-shape-corner-large)] bg-[var(--md-sys-color-tertiary-container)] p-4 text-[var(--md-sys-color-on-tertiary-container)]">
            <svg viewBox="0 0 24 24" fill="none" className="mt-0.5 size-5 shrink-0" aria-hidden="true">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
              <path d="M12 11v5m0-8h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <div className="min-w-0">
              <p className="text-sm font-semibold">Public or private?</p>
              <p className="mt-1 text-sm leading-relaxed opacity-90">
                Public rooms appear in Quick Join. Private rooms require a room code.
              </p>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}

CreateRoomPage.layout = "main";
