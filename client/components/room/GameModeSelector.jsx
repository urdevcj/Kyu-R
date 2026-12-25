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
              "transition-[background-color,border-color,box-shadow,transform] duration-200 ease-out",
              "motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg-muted)]",
              isSelected
                ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple-soft)] shadow-[inset_0_0_0_1px_var(--kyu-purple)]"
                : "border-[var(--kyu-border)] bg-[var(--kyu-card)] hover:border-[var(--kyu-border-strong)] hover:bg-[var(--color-bg-muted)]",
              disabled && "cursor-not-allowed opacity-60"
            )}
          >
            <span className="flex w-full items-center justify-between gap-3">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors",
                  isSelected
                    ? "bg-[var(--kyu-purple)] text-white"
                    : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)] group-hover:text-[var(--kyu-ink)]"
                )}
                aria-hidden="true"
              >
                {config.icon}
              </span>

              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isSelected
                    ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple)] text-white"
                    : "border-[var(--kyu-border-strong)] bg-transparent text-transparent"
                )}
                aria-hidden="true"
              >
                {isSelected && <KyuIcon name="check" className="size-4" />}
              </span>
            </span>

            <span className="mt-4 flex w-full flex-col gap-1">
              <span
                className={cn(
                  "text-base font-extrabold tracking-tight",
                  isSelected ? "text-[var(--kyu-purple)]" : "text-[var(--kyu-ink)]"
                )}
              >
                {config.label}
              </span>
              <span className="text-sm leading-5 text-[var(--kyu-muted)]">
                {config.description}
              </span>
            </span>

            <span
              className={cn(
                "mt-3 inline-flex min-h-6 items-center self-start rounded-full px-2.5 text-xs font-semibold",
                isSelected
                  ? "bg-[var(--kyu-card)] text-[var(--kyu-purple)]"
                  : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)]"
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
