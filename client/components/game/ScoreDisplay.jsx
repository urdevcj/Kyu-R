import { useState, useEffect, useRef } from "react";
import { cn } from "@/utils/cn";
import { formatScore } from "@/utils/formatters";

function usePreviousScore(score) {
  const ref = useRef(score);
  useEffect(() => {
    ref.current = score;
  });
  return ref.current;
}

export default function ScoreDisplay({
  score,
  lastDelta,
  rank,
  totalPlayers,
  className,
}) {
  const previousScore = usePreviousScore(score);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (score === previousScore || lastDelta == null) return;

    setFlash(lastDelta > 0 ? "gain" : "loss");
    const timer = setTimeout(() => setFlash(null), 1200);
    return () => clearTimeout(timer);
  }, [score, lastDelta, previousScore]);

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1",
        className
      )}
    >
      {/* Score */}
      <div className="relative flex items-center justify-center">
        <span
          aria-label={`Score: ${score} points`}
          className={cn(
            "text-3xl font-bold tabular-nums tracking-tight transition-colors duration-300 sm:text-4xl",
            flash === "gain" && "text-correct",
            flash === "loss" && "text-error",
            flash === null && "bg-clip-text text-transparent bg-brand-gradient"
          )}
        >
          {formatScore(score)}
        </span>

        {/* Delta indicator */}
        {lastDelta != null && flash !== null && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute -right-2 -top-3 translate-x-full text-xs font-bold tabular-nums",
              "animate-fade-up",
              lastDelta > 0
                ? "text-correct"
                : "text-error"
            )}
          >
            {lastDelta > 0 ? `+${formatScore(lastDelta)}` : formatScore(lastDelta)}
          </span>
        )}
      </div>

      <span className="text-xs font-medium uppercase tracking-wide text-neutral-400 dark:text-neutral-500">
        points
      </span>

      {/* Rank */}
      {rank != null && totalPlayers != null && (
        <div className="mt-1 flex items-center gap-1">
          <span
            aria-label={`Rank ${rank} of ${totalPlayers}`}
            className={cn(
              "text-sm font-semibold tabular-nums",
              rank === 1
                ? "text-warning dark:text-warning/90"
                : "text-neutral-500 dark:text-neutral-400"
            )}
          >
            #{rank}
          </span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            / {totalPlayers}
          </span>
        </div>
      )}
    </div>
  );
}