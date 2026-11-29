import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";

const sizeStyles = {
  sm: {
    number:  "text-4xl font-bold tabular-nums leading-none",
    label:   "text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]",
    wrapper: "gap-1",
  },
  md: {
    number:  "text-7xl font-bold tabular-nums leading-none",
    label:   "text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]",
    wrapper: "gap-2",
  },
  lg: {
    number:  "text-9xl font-bold tabular-nums leading-none",
    label:   "text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]",
    wrapper: "gap-3",
  },
};

// Each stage maps a remaining-count threshold to a color and scale pulse.
const stageStyles = {
  waiting: {
    number: "text-[var(--md-sys-color-outline)]",
    ring:   "",
  },
  ready: {
    number: "text-[var(--md-sys-color-on-surface)]",
    ring:   "",
  },
  go: {
    number: "text-brand",
    ring:   "ring-4 ring-[var(--md-sys-color-primary)]/30",
  },
};

const CountdownTimer = ({
  from = 3,
  onComplete,
  autoStart = true,
  size = "md",
  label,
  className,
}) => {
  const [count, setCount] = useState(from);
  const [started, setStarted] = useState(autoStart);
  const [completed, setCompleted] = useState(false);
  const [pulsing, setPulsing] = useState(false);
  const intervalRef = useRef(null);

  const start = () => setStarted(true);

  // Pulse animation fires on every tick to give each number a physical
  // "drop in" feel rather than just swapping text.
  const triggerPulse = () => {
    setPulsing(false);
    // Force a reflow so the animation restarts even if the class
    // was already applied from the previous tick.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setPulsing(true));
    });
  };

  useEffect(() => {
    if (!started || completed) return;

    triggerPulse();

    intervalRef.current = setInterval(() => {
      setCount((prev) => {
        const next = prev - 1;

        if (next <= 0) {
          clearInterval(intervalRef.current);
          setCompleted(true);
          return 0;
        }

        triggerPulse();
        return next;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [started]);

  // Fire onComplete after the final render cycle so the "0" or "Go"
  // state is visible for one frame before the parent transitions away.
  useEffect(() => {
    if (!completed) return;

    const timer = setTimeout(() => {
      onComplete?.();
    }, 500);

    return () => clearTimeout(timer);
  }, [completed]);

  const styles = sizeStyles[size];

  // Stage determines color — waiting (not started), counting down (ready),
  // or the final beat (go).
  const stage =
    !started
      ? "waiting"
      : completed || count <= 0
      ? "go"
      : "ready";

  const displayValue = completed ? "Go" : String(count);

  return (
    <div
      role="timer"
      aria-live="assertive"
      aria-atomic="true"
      aria-label={
        completed
          ? "Starting now"
          : `Game starting in ${count}`
      }
      className={cn(
        "flex flex-col items-center justify-center",
        styles.wrapper,
        className
      )}
    >
      {/* Number / Go */}
      <div
        className={cn(
          "flex items-center justify-center rounded-full transition-all duration-200",
          // Ring on the final "Go" beat
          stageStyles[stage].ring,
          size === "lg" ? "h-48 w-48" : size === "md" ? "h-32 w-32" : "h-20 w-20"
        )}
      >
        <span
          key={displayValue}
          className={cn(
            styles.number,
            stageStyles[stage].number,
            // Scale pulse on each tick
            pulsing && "animate-[countdown-pop_0.25s_ease-out_forwards]",
            // "Go" gets an extra scale-up burst
            completed && "animate-[countdown-go_0.4s_ease-out_forwards]"
          )}
        >
          {displayValue}
        </span>
      </div>

      {/* Optional context label beneath the number */}
      {label && !completed && (
        <p className={cn(styles.label)}>{label}</p>
      )}
    </div>
  );
};

export default CountdownTimer;