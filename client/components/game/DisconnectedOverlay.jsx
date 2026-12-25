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
        "bg-[var(--md-sys-color-surface)]/90 text-[var(--md-sys-color-on-surface)] backdrop-blur-sm",
        "motion-safe:animate-fade-in",
        className
      )}
    >
      <span className="text-[var(--md-sys-color-on-surface-variant)]">
        {DISCONNECTED_ICON}
      </span>

      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-lg font-semibold text-[var(--md-sys-color-on-surface)]">
          Connection lost
        </span>
        <p className="max-w-xs text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Your score is saved. Reconnecting automatically...
        </p>
      </div>

      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 motion-safe:animate-bounce rounded-full bg-[var(--md-sys-color-primary)] [animation-delay:-0.3s]"
          aria-hidden="true"
        />
        <span
          className="h-2 w-2 motion-safe:animate-bounce rounded-full bg-[var(--md-sys-color-primary)] [animation-delay:-0.15s]"
          aria-hidden="true"
        />
        <span
          className="h-2 w-2 motion-safe:animate-bounce rounded-full bg-[var(--md-sys-color-primary)]"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}