import { cn } from "@/utils/cn";

const DISCONNECTED_ICON = (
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
      d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l14.5 14.5a.75.75 0 1 0 1.06-1.06L3.28 2.22zM8.306 8.3a5.5 5.5 0 0 0-3.113 4.027M4.5 12H3M17.25 12h1.5M15.694 8.3a5.5 5.5 0 0 1 1.169 1.785M12 6.75V3M17.25 7.5l1.06-1.06M6.75 7.5 5.69 6.44M12 20.25v-.75m0 0a3 3 0 0 1-3-3h6a3 3 0 0 1-3 3z"
    />
  </svg>
);

export default function DisconnectedOverlay({ visible, className }) {
  if (!visible) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-label="Disconnected from the game"
      className={cn(
        "absolute inset-0 z-50 flex flex-col items-center justify-center gap-4",
        "bg-white/90 backdrop-blur-sm dark:bg-neutral-950/90",
        "animate-fade-in",
        className
      )}
    >
      <span className="text-neutral-400 dark:text-neutral-500">
        {DISCONNECTED_ICON}
      </span>

      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
          Connection lost
        </span>
        <p className="max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
          Your score is saved. Reconnecting automatically...
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 animate-bounce rounded-full bg-brand [animation-delay:-0.3s]"
          aria-hidden="true"
        />
        <span
          className="h-2 w-2 animate-bounce rounded-full bg-brand [animation-delay:-0.15s]"
          aria-hidden="true"
        />
        <span
          className="h-2 w-2 animate-bounce rounded-full bg-brand"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}