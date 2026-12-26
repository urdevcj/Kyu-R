import Link from "next/link";
import { KyuIcon } from "../../components/icons";
import CreateRoomForm from "../../components/room/CreateRoomForm";

const SETUP_STEPS = [
  { number: "1", title: "Choose a quiz", description: "Select the published quizzes for this session." },
  { number: "2", title: "Set the room", description: "Choose a mode, visibility, and player limit." },
  { number: "3", title: "Invite players", description: "Share the room code when your room is ready." },
];

export default function CreateRoomPage() {
  return (
    <main className="kyu-rooms-page mx-auto w-full max-w-[88rem] space-y-7 pb-12 sm:space-y-9">
      <header className="kyu-rooms-hero relative isolate overflow-hidden rounded-[1.75rem] px-6 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-11">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 -z-10 size-80 rounded-full border-[2.5rem] border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-[28%] -z-10 size-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="inline-flex min-h-8 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 text-xs font-bold uppercase tracking-[.1em] text-white/85">
            <KyuIcon name="users" className="size-4" />
            Live rooms
          </div>
          <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-tight tracking-[-.04em] text-white sm:text-4xl lg:text-5xl">
            Bring everyone into the game.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
            Choose your quizzes and room settings, then invite players with a code.
          </p>
        </div>
      </header>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-7">
        <section
          aria-labelledby="room-setup-heading"
          className="min-w-0 rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 shadow-[0_2px_0_color-mix(in_srgb,var(--kyu-ink)_4%,transparent)] sm:p-6 lg:p-7"
        >
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-[var(--kyu-border)] pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.1em] text-[var(--kyu-purple)]">Host a session</p>
              <h2 id="room-setup-heading" className="mt-1 font-display text-xl font-extrabold tracking-tight text-[var(--kyu-ink)] sm:text-2xl">
                Set up your room
              </h2>
            </div>
            <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-[var(--kyu-teal-soft)] px-3 text-xs font-bold text-[#145b46]">
              <KyuIcon name="users" className="size-3.5" />
              Multiplayer
            </span>
          </div>
          <CreateRoomForm />
        </section>

        <aside className="grid min-w-0 gap-4 lg:sticky lg:top-6">
          <section className="rounded-[1.5rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-5 sm:p-6">
            <h2 className="font-display text-base font-extrabold text-[var(--kyu-ink)]">Room setup</h2>
            <ol className="mt-5 space-y-5">
              {SETUP_STEPS.map((step, index) => (
                <li key={step.number} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--kyu-purple-soft)] text-sm font-extrabold tabular-nums text-[var(--kyu-purple)]">
                    {step.number}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-sm font-bold text-[var(--kyu-ink)]">{step.title}</p>
                    <p className="mt-1 text-xs leading-5 text-[var(--kyu-muted)]">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-[1.25rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] p-5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-[var(--kyu-teal-soft)] text-[#145b46]">
              <KyuIcon name="network" className="size-5" />
            </div>
            <h2 className="mt-3 text-sm font-extrabold text-[var(--kyu-ink)]">Playing on the same Wi-Fi?</h2>
            <p className="mt-1 text-sm leading-5 text-[var(--kyu-muted)]">
              Host a session through a dedicated local server.
            </p>
            <Link
              href="/room/lan"
              className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold text-[var(--kyu-purple)] transition-colors hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)]"
            >
              Open LAN multiplayer
              <KyuIcon name="arrowRight" className="size-4" />
            </Link>
          </section>

          <section className="flex items-start gap-3 rounded-[1.25rem] border border-[#f0d99a] bg-[#fff7e4] p-4 text-[#704900] dark:border-[#6b5524] dark:bg-[#342a16] dark:text-[#f5d98f]">
            <KyuIcon name="info" className="mt-0.5 size-5 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold">Room visibility</p>
              <p className="mt-1 text-xs leading-5">
                Public rooms can appear in Quick Join. Private rooms require an invite code.
              </p>
            </div>
          </section>
        </aside>
      </div>

      <style jsx global>{`
        .kyu-rooms-page { color:var(--kyu-ink); }
        .kyu-rooms-hero {
          background:linear-gradient(118deg,var(--kyu-purple) 0%,color-mix(in srgb,var(--kyu-purple) 78%,var(--kyu-ink)) 100%);
          box-shadow:0 7px 0 color-mix(in srgb,var(--kyu-purple) 13%,transparent),0 18px 42px color-mix(in srgb,var(--kyu-purple) 13%,transparent);
        }
        @media (max-width:639px) {
          .kyu-rooms-hero { border-radius:1.4rem; padding:1.375rem; }
        }
        @media (prefers-reduced-motion:reduce) {
          .kyu-rooms-page *,.kyu-rooms-page *::before,.kyu-rooms-page *::after { animation:none!important; transition:none!important; }
        }
      `}</style>
    </main>
  );
}

CreateRoomPage.layout = "main";
