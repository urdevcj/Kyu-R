import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const RECONNECT_ICON = <KyuIcon name="refresh" className="h-12 w-12" />;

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
      aria-atomic="true"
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