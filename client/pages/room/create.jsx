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
    description: "Choose how questions are delivered and set your room access.",
  },
  {
    number: "03",
    title: "Invite your players",
    description: "Create the room, then share its six-digit code with your group.",
  },
];

export default function CreateRoomPage() {
  return (
    <main className="mx-auto w-full max-w-[80rem] space-y-7 pb-6">\n      <div className="h-1 w-full rounded-full bg-brand-gradient" aria-hidden="true" />
      <header className="max-w-3xl">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-primary)]/20 bg-[var(--md-sys-color-primary-container)] px-3 py-1.5 text-xs font-semibold text-[var(--md-sys-color-primary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--md-sys-color-primary)]" />
          MULTIPLAYER
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-4xl">
          Host a game
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
          Bring everyone together for a live quiz. Choose your content, set up
          the room, and invite players when you’re ready.
        </p>
      </header>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem] xl:gap-7">
        <section
          aria-labelledby="room-setup-heading"
          className="relative min-w-0 overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-[0_0.625rem_2.125rem_rgb(20_20_40/0.055)] sm:p-6 lg:p-7"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-brand-gradient" aria-hidden="true" />\n          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">
                Room setup
              </p>
              <h2
                id="room-setup-heading"
                className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl"
              >
                Configure your session
              </h2>
              <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                You can share the room code after it’s created.
              </p>
            </div>
            <span className="rounded-lg border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              3 steps
            </span>
          </div>
          <CreateRoomForm />
        </section>

        <aside className="space-y-4 xl:sticky xl:top-6">
          <section className="relative overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 shadow-[0_0.5rem_1.75rem_rgb(20_20_40/0.05)] sm:p-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-brand-gradient" aria-hidden="true" />\n            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient text-white shadow-sm shadow-fuchsia-500/20">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M12 3v18m9-9H3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="font-display text-base font-bold text-[var(--md-sys-color-on-surface)]">
              Your room, your rules
            </h2>
            <p className="mt-1 text-sm leading-5 text-[var(--md-sys-color-on-surface-variant)]">
              Set up a session that works for your class, friends, or study group.
            </p>
            <ol className="mt-5 space-y-4">
              {STEPS.map((step) => (
                <li key={step.number} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-pink-100 via-fuchsia-100 to-violet-100 text-xs font-bold tabular-nums text-fuchsia-700 dark:from-pink-950/50 dark:via-fuchsia-950/50 dark:to-violet-950/50 dark:text-fuchsia-200">
                    {step.number}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                      {step.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="flex items-start gap-3 rounded-xl border border-sky-500/20 bg-sky-500/5 p-4">
            <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" aria-hidden="true">
              <path fillRule="evenodd" d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm.75 11.5a.75.75 0 0 1-1.5 0v-4a.75.75 0 0 1 1.5 0v4Zm-.75-6.25a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
            </svg>
            <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              Public rooms can be discovered through Quick Join. Private rooms
              are accessible with the room code.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

CreateRoomPage.layout = "main";
