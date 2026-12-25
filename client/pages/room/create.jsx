import Link from "next/link";
import CreateRoomForm from "../../components/room/CreateRoomForm";
import { KyuIcon } from "../../components/icons";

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
          className="absolute left-[1.0625rem] top-10 h-[calc(100%-1.5rem)] w-px bg-[var(--kyu-border)]"
        />
      )}
      <span className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--kyu-teal-soft)] text-xs font-semibold tabular-nums text-[#145b46]">
        {number}
      </span>
      <div className="min-w-0 pb-5">
        <p className="text-sm font-semibold text-[var(--kyu-ink)]">
          {title}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--kyu-muted)]">
          {description}
        </p>
      </div>
    </li>
  );
}

export default function CreateRoomPage() {
  return (
    <main className="kyu-room-create mx-auto w-full max-w-7xl space-y-6 pb-8 sm:space-y-8">
      <header className="relative isolate overflow-hidden rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-5 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-[var(--kyu-purple-soft)] opacity-60 blur-3xl"
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-7 items-center gap-2 rounded-full bg-[var(--kyu-teal-soft)] px-3 text-xs font-semibold text-[#145b46]">
            <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
            MULTIPLAYER
          </span>
          <span className="text-xs text-[var(--kyu-muted)]">
            Room setup
          </span>
        </div>
        <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-[var(--kyu-ink)] sm:text-4xl">
          Bring your group together.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--kyu-muted)] sm:text-base">
          Choose a published quiz, set up the room, and share its code.
        </p>
      </header>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] lg:gap-6">
        <section
          aria-labelledby="room-setup-heading"
          className="min-w-0 rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-4 sm:p-6 lg:p-7"
        >
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--kyu-purple)]">
                Configure session
              </p>
              <h2
                id="room-setup-heading"
                className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--kyu-ink)] sm:text-2xl"
              >
                Create your room
              </h2>
              <p className="mt-1 text-sm text-[var(--kyu-muted)]">
                The room is created after confirmation.
              </p>
            </div>
            <span className="inline-flex min-h-8 items-center rounded-full border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-3 text-xs font-medium text-[var(--kyu-muted)]">
              3 steps
            </span>
          </div>
          <CreateRoomForm />
        </section>

        <aside className="grid min-w-0 gap-4 lg:sticky lg:top-6">
          <section className="rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-5 sm:p-6">
            <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-[var(--kyu-purple-soft)] text-[#30278f]">
              <KyuIcon name="plus" className="size-6" />
            </div>
            <h2 className="font-display text-lg font-semibold text-[var(--kyu-ink)]">
              How it works
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[var(--kyu-muted)]">
              Set up, then host.
            </p>
            <ol className="mt-6">
              {STEPS.map((step, index) => (
                <StepItem key={step.number} {...step} last={index === STEPS.length - 1} />
              ))}
            </ol>
          </section>

          <section className="rounded-[1.125rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-4">
            <p className="text-sm font-semibold text-[var(--kyu-ink)]">Playing on the same Wi-Fi?</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--kyu-muted)]">Use a dedicated local server for multiplayer gameplay, with cloud sign-in and result saving.</p>
            <Link href="/room/lan" className="mt-3 inline-flex min-h-10 items-center rounded-full bg-[var(--kyu-teal-soft)] px-4 text-sm font-semibold text-[#145b46]">Open LAN multiplayer</Link>
          </section>

          <section className="flex items-start gap-3 rounded-[1.125rem] bg-[#fff4d8] p-4 text-[#704900]">
            <KyuIcon name="info" className="mt-0.5 size-5 shrink-0" />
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
