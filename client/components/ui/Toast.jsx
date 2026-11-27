import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

// Duration in ms before a toast auto-dismisses.
// Critical toasts (error) stay longer — players need time to read them.
const DURATION = {
  success: 3000,
  error: 6000,
  warning: 4500,
  info: 3500,
};

const ICONS = {
  success: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <path d="M2.5 8.5l3.5 3.5 7-7" />
    </svg>
  ),
  error: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <path d="M8 5v4M8 11v.5" />
      <circle cx="8" cy="8" r="6" />
    </svg>
  ),
  warning: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <path d="M8 3L14 13H2L8 3zM8 7v3M8 11.5v.5" />
    </svg>
  ),
  info: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    >
      <circle cx="8" cy="8" r="6" />
      <path d="M8 7v4M8 5.5v.5" />
    </svg>
  ),
};

const variantStyles = {
  success: {
    container:
      "bg-white border-emerald-200 dark:bg-neutral-900 dark:border-emerald-800",
    icon: "text-emerald-600 dark:text-emerald-400",
    progress: "bg-emerald-500 dark:bg-emerald-400",
    title: "text-neutral-900 dark:text-neutral-100",
    message: "text-neutral-500 dark:text-neutral-400",
  },
  error: {
    container:
      "bg-white border-red-200 dark:bg-neutral-900 dark:border-red-800",
    icon: "text-red-600 dark:text-red-400",
    progress: "bg-red-500 dark:bg-red-400",
    title: "text-neutral-900 dark:text-neutral-100",
    message: "text-neutral-500 dark:text-neutral-400",
  },
  warning: {
    container:
      "bg-white border-amber-200 dark:bg-neutral-900 dark:border-amber-800",
    icon: "text-amber-600 dark:text-amber-400",
    progress: "bg-amber-500 dark:bg-amber-400",
    title: "text-neutral-900 dark:text-neutral-100",
    message: "text-neutral-500 dark:text-neutral-400",
  },
  info: {
    container:
      "bg-white border-neutral-200 dark:bg-neutral-900 dark:border-neutral-700",
    icon: "text-brand dark:text-brand",
    progress: "bg-brand dark:bg-brand",
    title: "text-neutral-900 dark:text-neutral-100",
    message: "text-neutral-500 dark:text-neutral-400",
  },
};

// Single toast item. Manages its own timer, pause-on-hover, and exit animation.
const ToastItem = ({ id, variant = "info", title, message, onDismiss }) => {
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const remainingRef = useRef(DURATION[variant]);
  const startedAtRef = useRef(null);

  const styles = variantStyles[variant];
  const duration = DURATION[variant];

  const startTimer = () => {
    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => dismiss(), remainingRef.current);
  };

  const pauseTimer = () => {
    clearTimeout(timerRef.current);
    // Track how much time is left so we resume from where we paused.
    remainingRef.current -= Date.now() - startedAtRef.current;
    setPaused(true);
  };

  const resumeTimer = () => {
    setPaused(false);
    startTimer();
  };

  const dismiss = () => {
    clearTimeout(timerRef.current);
    setExiting(true);
    // Let the exit animation finish before removing from the DOM.
    setTimeout(() => onDismiss(id), 250);
  };

  useEffect(() => {
    startTimer();
    return () => clearTimeout(timerRef.current);
  }, []);

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
      onMouseEnter={pauseTimer}
      onMouseLeave={resumeTimer}
      onFocus={pauseTimer}
      onBlur={resumeTimer}
      className={cn(
        "relative w-full overflow-hidden rounded-xl border shadow-lg",
        "pointer-events-auto",
        styles.container,
        // Entrance
        !exiting && "animate-in slide-in-from-right-4 fade-in duration-300",
        // Exit
        exiting && "animate-out slide-out-to-right-4 fade-out duration-250"
      )}
    >
      <div className="flex items-start gap-3 px-4 py-3">
        {/* Variant icon */}
        <span className={cn("mt-0.5", styles.icon)}>{ICONS[variant]}</span>

        {/* Text content */}
        <div className="flex-1 min-w-0">
          {title && (
            <p className={cn("text-sm font-semibold leading-snug", styles.title)}>
              {title}
            </p>
          )}
          {message && (
            <p
              className={cn(
                "text-sm leading-snug",
                title ? "mt-0.5" : "",
                styles.message
              )}
            >
              {message}
            </p>
          )}
        </div>

        {/* Dismiss button */}
        <button
          onClick={dismiss}
          aria-label="Dismiss notification"
          className={cn(
            "shrink-0 rounded-md p-1 -mt-0.5 -mr-1",
            "text-neutral-400 hover:text-neutral-600 hover:bg-neutral-100",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
            "transition-colors duration-150",
            "dark:text-neutral-500 dark:hover:text-neutral-300 dark:hover:bg-neutral-800"
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-3.5 w-3.5"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      </div>

      {/* Progress bar — depletes over the toast's lifetime */}
      <div
        aria-hidden="true"
        style={{
          animationDuration: `${duration}ms`,
          animationPlayState: paused ? "paused" : "running",
        }}
        className={cn(
          "absolute bottom-0 left-0 h-0.5 w-full origin-left",
          "animate-[shrink_linear_forwards]",
          styles.progress
        )}
      />
    </div>
  );
};

// Toast container — renders all active toasts from uiStore into a portal.
const ToastContainer = ({ toasts = [], onDismiss }) => {
  if (toasts.length === 0) return null;

  return createPortal(
    <div
      aria-label="Notifications"
      className={cn(
        "fixed z-[60] flex flex-col gap-2 pointer-events-none",
        // Mobile: full-width strip at the top, inside safe area
        "top-[env(safe-area-inset-top,0px)] left-0 right-0 px-4 pt-3",
        // Tablet and above: anchored to top-right corner
        "sm:left-auto sm:right-4 sm:top-4 sm:w-[380px] sm:px-0 sm:pt-0"
      )}
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} onDismiss={onDismiss} />
      ))}
    </div>,
    document.body
  );
};

export { ToastItem, ToastContainer };
export default ToastContainer;