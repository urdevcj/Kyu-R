import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { listPublicRooms } from "@/services/room.service";
import { useModal } from "@/hooks/useModal";
import { ROUTES } from "@/utils/constants";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";

export default function QuickJoinModal() {
  const router = useRouter();
  const { modal, closeModal } = useModal();
  const [joinMethod, setJoinMethod] = useState("code");
  const [roomCode, setRoomCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState("");

  useEffect(() => {
    if (modal?.type !== "quickJoin" || joinMethod !== "public") return undefined;

    let active = true;
    const loadRooms = async () => {
      setRoomsLoading(true);
      setRoomsError("");
      try {
        const nextRooms = await listPublicRooms();
        if (active) setRooms(nextRooms);
      } catch (error) {
        if (active) setRoomsError(error?.message || "Unable to load public rooms.");
      } finally {
        if (active) setRoomsLoading(false);
      }
    };

    loadRooms();
    const refreshInterval = setInterval(loadRooms, 15000);
    return () => {
      active = false;
      clearInterval(refreshInterval);
    };
  }, [modal?.type, joinMethod]);

  if (modal?.type !== "quickJoin") return null;

  function handleCodeChange(value) {
    setRoomCode(value.replace(/\\D/g, "").slice(0, 6));
    setCodeError("");
  }

  function handleJoinByCode(event) {
    event.preventDefault();
    const code = roomCode.trim();
    if (!/^\\d{6}$/.test(code)) {
      setCodeError("Enter the six-digit room code to continue.");
      return;
    }
    closeModal();
    router.push(ROUTES.ROOM_LOBBY(code));
  }

  function handleJoinPublicRoom(room) {
    if (room.status !== "waiting" || room.isFull) return;
    closeModal();
    router.push(ROUTES.ROOM_LOBBY(room.roomCode));
  }

  function handleClose() {
    setJoinMethod("code");
    setRoomCode("");
    setCodeError("");
    setRooms([]);
    setRoomsError("");
    closeModal();
  }

  function getRoomStatus(room) {
    if (room.status === "in_progress") return "Playing";
    if (room.isFull) return "Full";
    return "Waiting";
  }

  function getStatusClass(status) {
    if (status === "Playing") return "bg-[var(--md-sys-color-tertiary-container)] text-[var(--md-sys-color-on-tertiary-container)]";
    if (status === "Full") return "bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]";
    return "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]";
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title="Join a game"
      description="Enter a private room code or browse public rooms."
      size="sm"
    >
      <div className="flex flex-col gap-5">
        <div className="h-1 w-full rounded-full bg-brand-gradient" aria-hidden="true" />
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[var(--md-sys-color-surface-container)] p-1" role="tablist" aria-label="Join method">
          <button
            type="button"
            role="tab"
            aria-selected={joinMethod === "code"}
            onClick={() => setJoinMethod("code")}
            className={cn(
              "min-h-11 rounded-xl px-3 text-sm font-semibold transition-all duration-200",
              joinMethod === "code"
                ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] shadow-sm"
                : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-on-surface)]/5"
            )}
          >
            Enter code
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={joinMethod === "public"}
            onClick={() => setJoinMethod("public")}
            className={cn(
              "min-h-11 rounded-xl px-3 text-sm font-semibold transition-all duration-200",
              joinMethod === "public"
                ? "bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)] shadow-sm"
                : "text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-on-surface)]/5"
            )}
          >
            Public Rooms
          </button>
        </div>

        {joinMethod === "code" ? (
          <form onSubmit={handleJoinByCode} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-2">
              <label htmlFor="private-room-code" className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
                Six-digit room code
              </label>
              <input
                id="private-room-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={roomCode}
                onChange={(event) => handleCodeChange(event.target.value)}
                placeholder="000000"
                aria-describedby={codeError ? "private-room-code-error" : "private-room-code-hint"}
                aria-invalid={Boolean(codeError)}
                className="min-h-14 w-full rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-low)] px-4 text-center font-mono text-2xl font-bold tracking-[0.45em] text-[var(--md-sys-color-on-surface)] outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:font-sans placeholder:text-base placeholder:font-medium placeholder:tracking-normal placeholder:text-[var(--md-sys-color-on-surface-variant)]/50 focus:border-[var(--md-sys-color-primary)] focus:bg-[var(--md-sys-color-surface)] focus:ring-4 focus:ring-[var(--md-sys-color-primary)]/10"
              />
              {codeError ? (
                <p id="private-room-code-error" role="alert" className="text-xs text-[var(--md-sys-color-error)]">{codeError}</p>
              ) : (
                <p id="private-room-code-hint" className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                  Ask the host to share the room code with you.
                </p>
              )}
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={roomCode.length !== 6} className="w-full justify-center">
              Join private room
            </Button>
          </form>
        ) : (
          <div className="flex min-h-40 flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Available public rooms</p>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Updates automatically every 15 seconds.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRoomsLoading(true);
                  listPublicRooms()
                    .then(setRooms)
                    .catch((error) => setRoomsError(error?.message || "Unable to load public rooms."))
                    .finally(() => setRoomsLoading(false));
                }}
                disabled={roomsLoading}
                className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary)]/10 disabled:opacity-50"
              >
                <span className={cn("text-base", roomsLoading && "animate-spin")}>↻</span>
                Refresh
              </button>
            </div>

            {roomsError && (
              <div role="alert" className="rounded-xl bg-[var(--md-sys-color-error-container)] p-3 text-sm text-[var(--md-sys-color-on-error-container)]">
                {roomsError}
              </div>
            )}

            {roomsLoading && rooms.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-8" aria-live="polite">
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-[var(--md-sys-color-primary)]/25 border-t-[var(--md-sys-color-primary)]" />
                <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading public rooms…</p>
              </div>
            ) : rooms.length === 0 && !roomsError ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--md-sys-color-surface-container-low)] px-4 py-8 text-center">
                <span className="text-2xl" aria-hidden="true">⌁</span>
                <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">No public rooms yet</p>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">When someone creates a public room, it will appear here.</p>
              </div>
            ) : (
              <div className="flex max-h-[min(52vh,28rem)] flex-col gap-2 overflow-y-auto overscroll-contain pr-1">
                {rooms.map((room) => {
                  const status = getRoomStatus(room);
                  const canJoin = status === "Waiting";
                  return (
                    <div
                      key={room.roomCode}
                      className="flex items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-3 transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container)]"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex min-w-0 items-center gap-2">
                          <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{room.quizTitle || "Quiz session"}</p>
                          <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold", getStatusClass(status))}>{status}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
                          <span>{room.playerCount} / {room.playerLimit} players</span>
                          {room.gameMode && <span className="capitalize">{room.gameMode} mode</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleJoinPublicRoom(room)}
                        disabled={!canJoin}
                        className="min-h-10 shrink-0 rounded-full bg-[var(--md-sys-color-primary)] px-4 text-xs font-semibold text-[var(--md-sys-color-on-primary)] transition-[transform,opacity,background-color] duration-200 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:bg-[var(--md-sys-color-surface-container-high)] disabled:text-[var(--md-sys-color-on-surface-variant)] disabled:opacity-70"
                      >
                        {canJoin ? "Join" : "Unavailable"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
