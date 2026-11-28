import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

const VARIANTS = {
  success: {
    label: "Success",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
        <path d="m5 12.5 4.2 4.2L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    accent: "bg-emerald-500",
    iconStyle: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    progress: "bg-emerald-500",
  },
  error: {
    label: "Something went wrong",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
        <path d="M12 8v5m0 3.5v.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    accent: "bg-rose-500",
    iconStyle: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
    progress: "bg-rose-500",
  },
  warning: {
    label: "Heads up",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
        <path d="M12 8v5m0 3.5v.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    accent: "bg-amber-500",
    iconStyle: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    progress: "bg-amber-500",
  },
  info: {
    label: "Information",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 11v5m0-8v.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    accent: "bg-brand-500",
    iconStyle: "bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300",
    progress: "bg-brand-500",
  },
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
        "border border-neutral-200/80 bg-white/95 shadow-[0_18px_55px_-18px_rgba(15,23,42,0.35)] backdrop-blur-xl",
        "dark:border-neutral-700/80 dark:bg-neutral-900/95",
        "transition-all duration-200 ease-out",
        exiting ? "translate-x-3 scale-[0.98] opacity-0" : "animate-in slide-in-from-top-3 fade-in duration-200"
      )}
    >
      <div className="flex items-start gap-3.5 p-4">
        <span className={cn("mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", config.iconStyle)}>
          {config.icon}
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-[13px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            {title || config.label}
          </p>
          {message && (
            <p className="mt-1 break-words text-[13px] leading-5 text-neutral-600 dark:text-neutral-300">
              {message}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss notification"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
            <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {duration > 0 && (
        <div className="h-[3px] w-full bg-neutral-100 dark:bg-neutral-800">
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
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-0 top-0 flex flex-col items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top,0px)+12px)] sm:left-auto sm:right-5 sm:inset-x-auto sm:w-[min(420px,calc(100vw-2.5rem))] sm:items-stretch sm:pt-5"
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
