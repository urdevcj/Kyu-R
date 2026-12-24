import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";
import { KyuIcon } from "@/components/icons";

const VARIANTS = {
  success: { label: "Success", icon: <KyuIcon name="checkCircle" />, accent: "bg-[var(--md-sys-color-success)]", iconStyle: "bg-[var(--md-sys-color-success-container)] text-[var(--md-sys-color-on-success-container)]", progress: "bg-[var(--md-sys-color-success)]" },
  error: { label: "Something went wrong", icon: <KyuIcon name="error" />, accent: "bg-[var(--md-sys-color-error)]", iconStyle: "bg-[var(--md-sys-color-error-container)] text-[var(--md-sys-color-on-error-container)]", progress: "bg-[var(--md-sys-color-error)]" },
  warning: { label: "Heads up", icon: <KyuIcon name="warning" />, accent: "bg-[var(--md-sys-color-warning)]", iconStyle: "bg-[var(--md-sys-color-warning-container)] text-[var(--md-sys-color-on-warning-container)]", progress: "bg-[var(--md-sys-color-warning)]" },
  info: { label: "Information", icon: <KyuIcon name="info" />, accent: "bg-[var(--md-sys-color-primary)]", iconStyle: "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]", progress: "bg-[var(--md-sys-color-primary)]" },
};

function ToastItem({ id, type = "info", variant, title, message, duration = 4000, onDismiss }) {
  const kind = VARIANTS[variant || type] ? variant || type : "info";
  const config = VARIANTS[kind];
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const remainingRef = useRef(Math.max(0, Number(duration) || 0));
  const startedAtRef = useRef(0);
  const dismissRef = useRef(null);

  const dismiss = useCallback(() => {
    if (exiting) return;
    clearTimeout(timerRef.current);
    setExiting(true);
    exitTimerRef.current = setTimeout(() => onDismiss?.(id), 180);
  }, [exiting, id, onDismiss]);

  dismissRef.current = dismiss;

  const startTimer = useCallback(() => {
    if (remainingRef.current <= 0) return;
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => dismissRef.current?.(), remainingRef.current);
  }, []);

  const pauseTimer = useCallback(() => {
    if (paused || !timerRef.current) return;
    clearTimeout(timerRef.current);
    remainingRef.current = Math.max(0, remainingRef.current - (Date.now() - startedAtRef.current));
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
        "pointer-events-auto relative w-full overflow-hidden rounded-2xl",
        "border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-high)] shadow-[var(--md-sys-elevation-level3)]",
        "",
        "kyu-toast-item",
        exiting ? "kyu-toast-exit" : "kyu-toast-enter"
      )}
    >
      <div className="flex items-start gap-3.5 p-4">
        <span className={cn("mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl", config.iconStyle)}>
          {config.icon}
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[0.8125rem] font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]">
            {title || config.label}
          </p>
          {message && (
            <p className="mt-1 break-words text-[0.8125rem] leading-5 text-[var(--md-sys-color-on-surface-variant)]">
              {message}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss notification"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--md-sys-color-on-surface-variant)] transition-colors hover:bg-[var(--md-sys-color-primary-container)] hover:text-[var(--md-sys-color-on-primary-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface-container-high)]"
        >
          <KyuIcon name="close" className="h-4 w-4" />
        </button>
      </div>

      {duration > 0 && (
        <div className="h-1 w-full bg-[var(--md-sys-color-surface-container-highest)]">
          <div
            className={cn("h-full origin-left", config.progress)}
            style={{
              width: "100%",
              animation: `toast-countdown ${duration}ms linear forwards`,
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
        className="pointer-events-none fixed inset-x-0 top-0 flex flex-col items-center gap-2.5 px-3 pt-[calc(env(safe-area-inset-top,0)+0.75rem)] sm:left-auto sm:right-5 sm:inset-x-auto sm:w-[min(26.25rem,calc(100vw-2.5rem))] sm:items-stretch sm:pt-5"
        style={{ zIndex: 2147483647 }}
      >
        {toasts.slice(-5).map((toast) => (
          <ToastItem key={toast.id} {...toast} onDismiss={onDismiss} />
        ))}
      </div>
    </>,
    document.body
  );
};

export { ToastItem, ToastContainer };
export default ToastContainer;
