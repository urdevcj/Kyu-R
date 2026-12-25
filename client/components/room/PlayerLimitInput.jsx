import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { PLAYER_LIMIT_MIN, PLAYER_LIMIT_MAX } from "@/utils/constants";

const MINUS_ICON = <KyuIcon name="minus" className="h-4 w-4" />;

const PLUS_ICON = <KyuIcon name="add" className="h-4 w-4" />;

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
          <span className="text-sm font-medium text-[var(--kyu-ink)]">
            Player limit
          </span>
          <span className="text-sm text-[var(--kyu-muted)]">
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
              "flex size-11 items-center justify-center rounded-full border border-[var(--kyu-border-strong)] text-[var(--kyu-muted)] transition-colors",
              "hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2",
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
              "h-11 w-20 rounded-[.625rem] border border-[var(--kyu-border-strong)] bg-[var(--kyu-card)] text-center text-base font-semibold tabular-nums",
              "text-[var(--kyu-ink)] transition-colors",
              "focus:border-[var(--kyu-purple)] focus:outline-none focus:ring-2 focus:ring-[var(--kyu-purple)]/20",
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
              "flex size-11 items-center justify-center rounded-full border border-[var(--kyu-border-strong)] text-[var(--kyu-muted)] transition-colors",
              "hover:bg-[var(--color-bg-muted)] hover:text-[var(--kyu-ink)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2",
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