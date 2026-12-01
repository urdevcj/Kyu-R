import { useState, useEffect, useRef } from "react";
import { cn } from "@/utils/cn";

const URGENCY_THRESHOLD = 10;
const WARNING_THRESHOLD = 20;

function getTimerState(secondsRemaining, timeLimit) {
  if (secondsRemaining <= URGENCY_THRESHOLD) return "urgent";
  if (secondsRemaining <= WARNING_THRESHOLD) return "warning";
  return "normal";
}

const TIMER_STYLES = {
  normal: {
    text: "text-neutral-900 dark:text-neutral-50",
    ring: "stroke-[var(--md-sys-color-primary)]",
    track: "stroke-neutral-200 dark:stroke-neutral-700",
  },
  warning: {
    text: "text-warning-dark dark:text-warning",
    ring: "stroke-warning",
    track: "stroke-warning/20 dark:stroke-warning/15",
  },
  urgent: {
    text: "text-error dark:text-error/90",
    ring: "stroke-error",
    track: "stroke-error/20 dark:stroke-error/15",
  },
};

export default function GameTimer({
  startTime,
  timeLimit,
  onExpire,
  paused = false,
  className,
}) {
  const [secondsRemaining, setSecondsRemaining] = useState(timeLimit);
  const onExpireRef = useRef(onExpire);
  const hasExpired = useRef(false);

  // Keep the callback ref current without restarting the effect.
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    hasExpired.current = false;

    if (paused) return;

    function tick() {
      // Server-authoritative time calculation — not a simple countdown.
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, timeLimit - elapsed);
      setSecondsRemaining(remaining);

      if (remaining <= 0 && !hasExpired.current) {
        hasExpired.current = true;
        onExpireRef.current?.();
      }
    }

    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [startTime, timeLimit, paused]);

  const timerState = getTimerState(secondsRemaining, timeLimit);
  const styles = TIMER_STYLES[timerState];

  const displaySeconds = Math.ceil(secondsRemaining);
  const progress = timeLimit > 0 ? secondsRemaining / timeLimit : 0;

  // SVG ring calculation.
  const size = 76;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={`${displaySeconds} seconds remaining`}
      className={cn("flex flex-col items-center gap-1.5", className)}
    >
      <div className="relative flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className={styles.track}
          />

          {/* Progress ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn(
              styles.ring,
              "transition-[stroke-dashoffset] duration-250 ease-linear",
              timerState === "urgent" && "animate-pulse"
            )}
          />
        </svg>

        {/* Seconds display */}
        <span
          className={cn(
            "absolute font-bold tabular-nums transition-colors duration-500",
            displaySeconds >= 100 ? "text-lg" : "text-2xl",
            styles.text
          )}
        >
          {displaySeconds}
        </span>
      </div>

      <span className="text-xs text-neutral-400 dark:text-neutral-500">
        sec
      </span>
    </div>
  );
}