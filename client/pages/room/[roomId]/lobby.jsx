import { useEffect } from "react";
import { useRouter } from "next/router";
import RoomCodeDisplay from "../../../components/room/RoomCodeDisplay";
import PlayerList from "../../../components/room/PlayerList";
import StartGameButton from "../../../components/room/StartGameButton";
import RoomSettingsPanel from "../../../components/room/RoomSettingsPanel";
import GameModeSelector from "../../../components/room/GameModeSelector";
import Spinner from "../../../components/ui/Spinner";
import { useRoom } from "../../../hooks/useRoom";
import { useSocket } from "../../../hooks/useSocket";
import { useGame } from "../../../hooks/useGame";
import { useRoomStore, useGameStore, useAuthStore } from "../../../store";
import { GAME_PHASE } from "../../../utils/constants";

function LobbyIcon({ children, className = "" }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${className}`}>
      <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
        {children}
      </svg>
    </span>
  );
}

export default function LobbyPage() {
  const router = useRouter();
  const { roomId } = router.query;

  const { joinRoom } = useRoom(roomId);
  const { send } = useSocket();
  useGame(roomId);

  useEffect(() => {
    if (roomId) joinRoom();
  }, [roomId, joinRoom]);

  const {
    roomCode,
    players,
    isHost,
    quiz,
    mode,
    visibility,
    playerLimit,
    host,
  } = useRoomStore();
  const { phase } = useGameStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (phase === GAME_PHASE.STARTING || phase === GAME_PHASE.QUESTION) {
      router.replace(`/room/${roomId}/game`);
    }
  }, [phase, roomId, router]);

  if (!roomCode) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center px-4 py-10">
        <div className="flex animate-fade-in flex-col items-center gap-4 rounded-[2rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-8 py-8 text-center shadow-[var(--shadow-card)]">
          <Spinner size="lg" />
          <div>
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Connecting to your room</p>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">Getting the lobby ready…</p>
          </div>
        </div>
      </main>
    );
  }

  const playerCount = players?.length ?? 0;

  return (
    <main className="mx-auto w-full max-w-[80rem] space-y-5 px-4 py-5 motion-safe:animate-fade-in sm:space-y-7 sm:px-6 sm:py-8 lg:px-8">
      <section className="group relative isolate overflow-hidden rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] shadow-[0_0.75rem_2.5rem_rgb(20_20_40/0.055)] transition-shadow duration-500 hover:shadow-[0_1rem_3rem_rgb(20_20_40/0.09)] sm:rounded-[2rem]">
        <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full blur-3xl motion-safe:animate-pulse-soft" style={{ backgroundColor: "color-mix(in srgb, var(--md-sys-color-primary) 10%, transparent)" }} />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-64 w-64 rounded-full blur-3xl motion-safe:animate-pulse-soft" style={{ backgroundColor: "color-mix(in srgb, var(--md-sys-color-primary) 8%, transparent)" }} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-brand-gradient" aria-hidden="true" />        <div className="relative grid min-w-0 gap-7 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(17.5rem,0.8fr)] lg:items-center lg:gap-10 lg:p-9">
          <div className="min-w-0">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-tertiary)]/20 bg-[var(--md-sys-color-tertiary-container)] px-3.5 py-2 text-xs font-semibold text-[var(--md-sys-color-on-tertiary-container)]">
              <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-tertiary)] motion-safe:animate-pulse" />
              LIVE ROOM · WAITING LOBBY
            </div>
            <p className="text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">
              {isHost ? "You're hosting this session" : "You're in the lobby"}
            </p>
            <h1 className="mt-1 break-words font-display text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-[1.08] tracking-tight text-[var(--md-sys-color-on-surface)]">
              Waiting for players
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-base">
              {isHost
                ? "Share your room code with everyone you want to play with. You can start the game when you're ready."
                : "You're all set. Share the room code with friends and get ready for the game."}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="inline-flex min-w-0 items-center gap-2.5 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] px-3.5 py-3 transition-colors duration-300 hover:bg-[var(--md-sys-color-surface-container-high)]">
                <LobbyIcon className="h-8 w-8 rounded-lg bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
                  <path d="M10 2.5 3 6v8l7 3.5 7-3.5V6l-7-3.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                  <path d="m3.5 6.2 6.5 3.3 6.5-3.3M10 9.5v8" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                </LobbyIcon>
                <span>
                  <span className="block text-[0.6875rem] text-[var(--md-sys-color-on-surface-variant)]">Players joined</span>
                  <span className="block text-sm font-bold tabular-nums text-[var(--md-sys-color-on-surface)]" aria-live="polite" aria-atomic="true">{playerCount} <span className="font-medium text-[var(--md-sys-color-on-surface-variant)]">/ {playerLimit}</span></span>
                </span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3.5 py-2.5">
                <LobbyIcon className="h-8 w-8 rounded-lg bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
                  <path d="M10 2.5v15M2.5 10h15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.3" />
                </LobbyIcon>
                <span>
                  <span className="block text-[0.6875rem] text-[var(--md-sys-color-on-surface-variant)]">Game format</span>
                  <span className="block text-sm font-bold capitalize text-[var(--md-sys-color-on-surface)]">{mode}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]/90 p-5 text-center shadow-[0_0.75rem_2rem_rgb(20_20_40/0.07)] backdrop-blur-xl transition-transform duration-500 motion-safe:hover:-translate-y-1 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--md-sys-color-on-surface-variant)]">
              Invite players with this code
            </p>
            <div className="mt-3">
              <RoomCodeDisplay code={roomCode} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              {visibility === "public"
                ? "This room is public and can also be discovered through Quick Join."
                : "This is a private room. Only players with the code can join."}
            </p>
          </div>
        </div>
      </section>

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(18.75rem,0.75fr)] lg:gap-6">
        <div className="min-w-0 space-y-5">
          <section className="rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-[0_0.5rem_1.75rem_rgb(20_20_40/0.045)] transition-shadow duration-300 hover:shadow-[0_0.75rem_2rem_rgb(20_20_40/0.07)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Room activity</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[var(--md-sys-color-on-surface)]">Players in the room</h2>
                <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Players appear here as they join.</p>
              </div>
              <span className="rounded-lg border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-3 py-1.5 text-xs font-semibold tabular-nums text-[var(--md-sys-color-on-surface-variant)]">
                {playerCount} / {playerLimit} spots
              </span>
            </div>
            <PlayerList
              players={players}
              hostId={host?.userId}
              currentUserId={user?.uid}
              playerLimit={playerLimit}
            />
          </section>

          {isHost && (
            <section className="rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-[0_0.5rem_1.75rem_rgb(20_20_40/0.045)] transition-shadow duration-300 sm:p-5">
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Host controls</p>
                <h2 className="mt-1 font-display text-lg font-bold text-[var(--md-sys-color-on-surface)]">Game mode</h2>
                <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Choose the pace for this room before starting.</p>
              </div>
              <GameModeSelector
                value={mode}
                onChange={(nextMode) => send("lobby:update_settings", { mode: nextMode })}
                disabled={!isHost}
              />
            </section>
          )}
        </div>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-6">
          <RoomSettingsPanel
            room={{
              gameMode: mode,
              isPublic: visibility === "public",
              playerLimit,
              questionCount: quiz?.questionCount,
              quizTitle: quiz?.title,
            }}
          />

          <section className="relative overflow-hidden rounded-[1.75rem] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-5 shadow-[0_0.5rem_1.75rem_rgb(20_20_40/0.045)] transition-shadow duration-300 sm:p-6">
            <div className="mb-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Ready when you are</p>
              <h2 className="mt-1 font-display text-lg font-bold text-[var(--md-sys-color-on-surface)]">
                {isHost ? "Start the session" : "Hang tight"}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {isHost
                  ? "Everyone in the room will move into the game together."
                  : "The host will start the game when everyone has joined."}
              </p>
            </div>
            {isHost ? (
              <StartGameButton
                roomId={roomId}
                playerCount={playerCount}
                minPlayers={1}
                className="w-full justify-center"
              />
            ) : (
              <div className="flex items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden="true">
                    <path d="m5 10 3.2 3.2L15.5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">You’re connected. The game will begin automatically when the host starts.</span>
              </div>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}

LobbyPage.layout = "none";
