import { cn } from "@/utils/cn";

const RECONNECT_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-12 w-12"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
    />
  </svg>
);

export default function ReconnectingOverlay({
  visible,
  attemptCount,
  onGiveUp,
  className,
}) {
  if (!visible) return null;

  const showGiveUp = attemptCount != null && attemptCount >= 3;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-label="Reconnecting to the game"
      className={cn(
        "absolute inset-0 z-50 flex flex-col items-center justify-center gap-4",
        "bg-white/90 backdrop-blur-sm dark:bg-neutral-950/90",
        "animate-fade-in",
        className
      )}
    >
      <span
        className={cn(
          "text-brand animate-spin [animation-duration:1.5s]"
        )}
      >
        {RECONNECT_ICON}
      </span>

      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
          Reconnecting
          {attemptCount != null && attemptCount > 1 && (
            <span className="ml-1.5 text-sm font-normal text-neutral-400 dark:text-neutral-500">
              (attempt {attemptCount})
            </span>
          )}
        </span>
        <p className="max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
          Trying to restore your session. Your score is preserved.
        </p>
      </div>

      {showGiveUp && onGiveUp && (
        <button
          type="button"
          onClick={onGiveUp}
          className={cn(
            "mt-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
            "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
            "dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          )}
        >
          Leave game
        </button>
      )}
    </div>
  );
}