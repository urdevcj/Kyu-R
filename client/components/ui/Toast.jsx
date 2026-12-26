import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";
import { KyuIcon } from "@/components/icons";

const VARIANTS = {
  success: {
    label: "Saved",
    icon: "checkCircle",
    accent: "bg-[var(--kyu-success)]",
    iconStyle: "bg-[var(--kyu-teal-soft)] text-[var(--kyu-teal)]",
    progress: "bg-[var(--kyu-success)]",
    border: "border-l-[var(--kyu-success)]",
  },
  error: {
    label: "Couldn't complete that",
    icon: "error",
    accent: "bg-[var(--kyu-error)]",
    iconStyle: "bg-[var(--kyu-coral-soft)] text-[var(--kyu-error)]",
    progress: "bg-[var(--kyu-error)]",
    border: "border-l-[var(--kyu-error)]",
  },
  warning: {
    label: "Needs your attention",
    icon: "warning",
    accent: "bg-[var(--kyu-warning)]",
    iconStyle: "bg-[var(--color-warning-bg)] text-[var(--kyu-gold-ink)]",
    progress: "bg-[var(--kyu-warning)]",
    border: "border-l-[var(--kyu-warning)]",
  },
  info: {
    label: "Kyu-R update",
    icon: "info",
    accent: "bg-[var(--kyu-purple)]",
    iconStyle: "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]",
    progress: "bg-[var(--kyu-purple)]",
    border: "border-l-[var(--kyu-purple)]",
  },
};

const DEFAULT_DURATION = { success: 5000, error: 0, warning: 7000, info: 5000 };
const EXIT_DURATION = 180;

function ToastItem({
  id,
  type = "info",
  variant,
  title,
  message,
  description,
  duration,
  action,
  onDismiss,
}) {
  const kind = VARIANTS[variant || type] ? variant || type : "info";
  const config = VARIANTS[kind];
  const timeout =
    duration === undefined || duration === null
      ? DEFAULT_DURATION[kind]
      : Math.max(0, Number(duration) || 0);
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const remainingRef = useRef(timeout);
  const startedAtRef = useRef(0);
  const dismissRef = useRef(null);
  const detail = message || description;

  const dismiss = useCallback(() => {
    if (exiting) return;
    clearTimeout(timerRef.current);
    setExiting(true);
    exitTimerRef.current = setTimeout(() => onDismiss?.(id), EXIT_DURATION);
  }, [exiting, id, onDismiss]);

  dismissRef.current = dismiss;

  const startTimer = useCallback(() => {
    if (remainingRef.current <= 0) return;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(
      () => dismissRef.current?.(),
      remainingRef.current
    );
  }, []);

  const pauseTimer = useCallback(() => {
    if (paused || !timerRef.current) return;
    clearTimeout(timerRef.current);
    remainingRef.current = Math.max(
      0,
      remainingRef.current - (Date.now() - startedAtRef.current)
    );
    timerRef.current = null;
    setPaused(true);
  }, [paused]);

  const resumeTimer = useCallback(() => {
    if (!paused) return;
    setPaused(false);
    startTimer();
  }, [paused, startTimer]);

  useEffect(() => {
    startTimer();
    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(exitTimerRef.current);
    };
  }, [startTimer]);

  const handleAction = () => {
    action?.onClick?.();
    dismiss();
  };

  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      aria-live={kind === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      onMouseEnter={pauseTimer}
      onMouseLeave={resumeTimer}
      onFocus={pauseTimer}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) resumeTimer();
      }}
      className={cn(
        "kyu-toast-item pointer-events-auto relative w-full overflow-hidden rounded-2xl",
        "border border-l-[3px] border-[var(--kyu-border)] bg-[var(--kyu-card)]",
        "shadow-[var(--shadow-modal)] ring-1 ring-black/[0.02]",
        config.border,
        exiting ? "kyu-toast-exit" : "kyu-toast-enter"
      )}
    >
      <div className="flex min-w-0 items-start gap-3 px-3.5 py-3 sm:gap-3.5 sm:px-4 sm:py-3.5">
        <span
          className={cn(
            "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            config.iconStyle
          )}
          aria-hidden="true"
        >
          <KyuIcon name={config.icon} className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-extrabold leading-5 tracking-tight text-[var(--kyu-ink)]">
            {title || config.label}
          </p>
          {detail && (
            <p className="mt-1 break-words text-[0.8125rem] leading-5 text-[var(--kyu-muted)]">
              {detail}
            </p>
          )}
          {action?.label && (
            <button
              type="button"
              onClick={handleAction}
              className="mt-2 inline-flex min-h-10 items-center rounded-xl border border-[var(--kyu-purple)]/20 bg-[var(--kyu-purple-soft)] px-3 text-sm font-extrabold text-[var(--kyu-purple)] transition-[background-color,transform] hover:bg-[var(--kyu-purple)]/15 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] motion-reduce:transition-none"
            >
              {action.label}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss notification"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--kyu-muted)] transition-[background-color,color,transform] hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)] motion-reduce:transition-none"
        >
          <KyuIcon name="close" className="h-4 w-4" />
        </button>
      </div>

      {timeout > 0 && (
        <div
          className="h-1 w-full bg-[var(--kyu-border)]"
          aria-hidden="true"
        >
          <div
            className={cn("h-full origin-left", config.progress)}
            style={{
              width: "100%",
              animation: `toast-countdown ${timeout}ms linear forwards`,
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        </div>
      )}
    </div>
  );
}

const ToastContainer = ({ toasts = [], onDismiss }) => {
  if (typeof document === "undefined" || toasts.length === 0) return null;

  return createPortal(
    <>
      <style>{`@keyframes toast-countdown { from { transform: scaleX(1); } to { transform: scaleX(0); } }`}</style>
      <div
        role="region"
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[1100] flex flex-col items-center gap-2 px-3 pb-[calc(env(safe-area-inset-bottom,0)+0.875rem)] sm:bottom-auto sm:left-auto sm:right-5 sm:top-0 sm:w-[min(26.25rem,calc(100vw-2.5rem))] sm:items-stretch sm:px-0 sm:pb-0 sm:pt-5"
      >
        {toasts.slice(-3).map((toast) => (
          <ToastItem key={toast.id} {...toast} onDismiss={onDismiss} />
        ))}
      </div>
    </>,
    document.body
  );
};

export { ToastItem, ToastContainer };
export default ToastContainer;
