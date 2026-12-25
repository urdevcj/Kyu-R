import { GAME_MODES } from "@/utils/constants";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";

const MODE_CONFIG = {
  [GAME_MODES.RUSH]: {
    label: "Rush",
    description: "Everyone answers each question together at the same time.",
    detail: "Shared pace",
    icon: <KyuIcon name="clock" className="h-5 w-5" />,
  },
  [GAME_MODES.NORMAL]: {
    label: "Normal",
    description: "Each player works through the questions independently.",
    detail: "Individual pace",
    icon: <KyuIcon name="users" className="h-5 w-5" />,
  },
};

export default function GameModeSelector({ value, onChange, disabled = false }) {
  return (
    <div
      role="group"
      aria-label="Game mode options"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {Object.entries(MODE_CONFIG).map(([mode, config]) => {
        const isSelected = value === mode;

        return (
          <button
            key={mode}
            type="button"
            aria-pressed={isSelected}
            onClick={() => !disabled && onChange(mode)}
            disabled={disabled}
            className={cn(
              "group relative flex min-h-36 min-w-0 flex-col rounded-2xl border p-4 text-left",
              "transition-[background-color,border-color,box-shadow,transform,color] duration-200 ease-out",
              "motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md",
              "focus-visible:enabled:outline-none focus-visible:enabled:bg-[var(--kyu-purple-hover)] focus-visible:enabled:text-white focus-visible:enabled:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-muted)]",
              isSelected
                ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple)] text-white shadow-[inset_0_0_0_1px_var(--kyu-purple)]"
                : "border-[var(--kyu-border)] bg-[var(--kyu-card)] text-[var(--kyu-ink)] hover:enabled:border-[var(--kyu-purple)] hover:enabled:bg-[var(--kyu-purple-hover)] hover:enabled:text-white active:enabled:border-[var(--kyu-purple)] active:enabled:bg-[var(--kyu-purple-pressed)] active:enabled:text-white",
              disabled && "cursor-not-allowed opacity-60 disabled:border-[var(--kyu-border)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--kyu-disabled)]"
            )}
          >
            <span className="flex w-full items-center justify-between gap-3">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors",
                  isSelected
                    ? "bg-white/15 text-white group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
                    : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)] group-hover:bg-white/15 group-hover:text-white group-active:bg-white/15 group-active:text-white group-focus-visible:bg-white/15 group-focus-visible:text-white group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
                )}
                aria-hidden="true"
              >
                {config.icon}
              </span>

              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isSelected
                    ? "border-white bg-white text-[var(--kyu-purple)] group-disabled:border-[var(--kyu-border)] group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
                    : "border-[var(--kyu-border-strong)] bg-transparent text-transparent group-hover:border-white group-hover:bg-white group-hover:text-[var(--kyu-purple)] group-active:border-white group-active:bg-white group-active:text-[var(--kyu-purple)] group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-[var(--kyu-purple)] group-disabled:border-[var(--kyu-border)] group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
                )}
                aria-hidden="true"
              >
                {isSelected && <KyuIcon name="check" className="size-4" />}
              </span>
            </span>

            <span className="mt-4 flex w-full flex-col gap-1">
              <span className="text-base font-extrabold tracking-tight">
                {config.label}
              </span>
              <span className="text-sm leading-5 text-current/80">
                {config.description}
              </span>
            </span>

            <span
              className={cn(
                "mt-3 inline-flex min-h-6 items-center self-start rounded-full px-2.5 text-xs font-semibold",
                isSelected
                  ? "bg-white/15 text-white group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
                  : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)] group-hover:bg-white/15 group-hover:text-white group-active:bg-white/15 group-active:text-white group-focus-visible:bg-white/15 group-focus-visible:text-white group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
              )}
            >
              {config.detail}
            </span>
          </button>
        );
      })}
    </div>
  );
}
