import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { useRoomStore, useGameStore } from "../../store";
import { GAME_PHASE } from "../../utils/constants";

const CHECK_INTERVAL_MS = 60_000;
const BUILD_ID = process.env.NEXT_PUBLIC_BUILD_ID || "";

export default function DeploymentUpdateManager() {
  const router = useRouter();
  const roomCode = useRoomStore((state) => state.roomCode);
  const phase = useGameStore((state) => state.phase);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const checkingRef = useRef(false);

  const checkForUpdate = useCallback(async () => {
    if (!BUILD_ID || checkingRef.current || typeof document === "undefined" || document.visibilityState !== "visible") return;
    checkingRef.current = true;
    try {
      const response = await fetch("/api/deployment-version", {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data?.deploymentId && data.deploymentId !== BUILD_ID) {
        setUpdateAvailable(true);
        setDismissed(false);
      }
    } catch {
      // A failed version check must never interrupt a session or trigger a reload.
    } finally {
      checkingRef.current = false;
    }
  }, []);

  useEffect(() => {
    if (!BUILD_ID) return undefined;
    checkForUpdate();
    const interval = window.setInterval(checkForUpdate, CHECK_INTERVAL_MS);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") checkForUpdate();
    };
    window.addEventListener("focus", checkForUpdate);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", checkForUpdate);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [checkForUpdate]);

  const inRoom = Boolean(roomCode) || router.pathname.startsWith("/room/");
  const inLobby = phase === GAME_PHASE.LOBBY || router.pathname.endsWith("/lobby");
  const activeGame = [
    GAME_PHASE.STARTING,
    GAME_PHASE.QUESTION,
    GAME_PHASE.RESULTS,
    GAME_PHASE.WAITING,
  ].includes(phase);

  useEffect(() => {
    if (!inRoom && updateAvailable) setDismissed(false);
  }, [inRoom, updateAvailable]);

  if (!updateAvailable || dismissed) return null;

  return (
    <aside
      className="fixed right-3 top-[calc(env(safe-area-inset-top,0px)+0.75rem)] z-[2147483647] w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-4 shadow-[0_1rem_3rem_rgb(0_0_0/0.18)] sm:right-5 sm:top-5"
      role="status"
      aria-live="polite"
      aria-label="Application update available"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <path d="M20 7v5h-5M4 17v-5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5.6 9a7 7 0 0 1 11.7-2L20 12M4 12l2.7 5a7 7 0 0 0 11.7-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">A new Kyu-R version is available</p>
          <p className="mt-1 text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">
            {inRoom
              ? inLobby
                ? "A new version is available. Finish or leave your current room before updating so you don't lose your place in the lobby."
                : activeGame
                  ? "You're in a multiplayer game. Finish the game and leave the room before updating to avoid interrupting play."
                  : "You're currently in a room. Leave the room before updating so your session is not interrupted."
              : "Update now to load the latest version. Your account and saved preferences will remain available."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              disabled={inRoom}
              className="touch-target rounded-xl bg-[var(--md-sys-color-primary)] px-4 py-2 text-xs font-bold text-[var(--md-sys-color-on-primary)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {inRoom ? "Update after leaving room" : "Update now"}
            </button>
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="touch-target rounded-xl px-3 py-2 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-surface-container-high)]"
              aria-label="Dismiss update notice"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
