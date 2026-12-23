import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const DISCONNECTED_ICON = <KyuIcon name="connectionLost" className="h-12 w-12" />;

export default function DisconnectedOverlay({ visible, className }) {
  if (!visible) return null;

  return (
    <div
      role="alert"
      aria-atomic="true"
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