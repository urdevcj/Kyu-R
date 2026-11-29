import { cn } from "@/utils/cn";
import { PLAYER_LIMIT_MIN, PLAYER_LIMIT_MAX } from "@/utils/constants";

const MINUS_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M4 10a.75.75 0 0 1 .75-.75h10.5a.75.75 0 0 1 0 1.5H4.75A.75.75 0 0 1 4 10z"
      clipRule="evenodd"
    />
  </svg>
);

const PLUS_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
  </svg>
);

export default function PlayerLimitInput({
  value,
  onChange,
  disabled = false,
  className,
}) {
  const atMin = value <= PLAYER_LIMIT_MIN;
  const atMax = value >= PLAYER_LIMIT_MAX;

  function handleStep(delta) {
    const next = Math.max(PLAYER_LIMIT_MIN, Math.min(PLAYER_LIMIT_MAX, value + delta));
    if (next !== value) onChange(next);
  }

  function handleInputChange(e) {
    const parsed = parseInt(e.target.value, 10);
    if (isNaN(parsed)) return;
    const clamped = Math.max(PLAYER_LIMIT_MIN, Math.min(PLAYER_LIMIT_MAX, parsed));
    onChange(clamped);
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
            Player limit
          </span>
          <span className="text-xs text-neutral-400 dark:text-neutral-500">
            {PLAYER_LIMIT_MIN}–{PLAYER_LIMIT_MAX} players.
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            disabled={disabled || atMin}
            aria-label="Decrease player limit"
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 transition-colors",
              "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
              "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
              (disabled || atMin) && "cursor-not-allowed opacity-40"
            )}
          >
            {MINUS_ICON}
          </button>

          <input
            type="number"
            value={value}
            onChange={handleInputChange}
            min={PLAYER_LIMIT_MIN}
            max={PLAYER_LIMIT_MAX}
            disabled={disabled}
            aria-label={`Player limit: ${value}`}
            className={cn(
              "h-10 w-16 rounded-xl border border-neutral-200 bg-white text-center text-sm font-semibold tabular-nums shadow-sm",
              "text-neutral-900 transition-colors",
              "focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20",
              "dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50",
              "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              disabled && "cursor-not-allowed opacity-60"
            )}
          />

          <button
            type="button"
            onClick={() => handleStep(1)}
            disabled={disabled || atMax}
            aria-label="Increase player limit"
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 transition-colors",
              "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
              "dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
              (disabled || atMax) && "cursor-not-allowed opacity-40"
            )}
          >
            {PLUS_ICON}
          </button>
        </div>
      </div>
    </div>
  );
}