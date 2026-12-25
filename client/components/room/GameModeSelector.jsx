import { GAME_MODES } from "@/utils/constants";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";

const MODE_CONFIG = {
  [GAME_MODES.RUSH]: {
    label: "Rush",
    description:
      "Everyone answers the same question at the same time. Server controls the pace.",
    icon: <KyuIcon name="clock" className="h-5 w-5" />,
  },
  [GAME_MODES.NORMAL]: {
    label: "Normal",
    description:
      "Players race through questions independently in their own randomized order.",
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
              "group flex min-h-36 flex-col gap-3 rounded-[1.125rem] border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out motion-safe:hover:-translate-y-1 hover:shadow-md",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)]",
              
              isSelected
                ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple-soft)]"
                : "border-[var(--kyu-border)] bg-[var(--kyu-card)] hover:border-[var(--kyu-border-strong)] hover:bg-[var(--color-bg-muted)]",
              disabled && "cursor-not-allowed opacity-60"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105",
                  isSelected
                    ? "bg-[var(--kyu-purple)] text-[#fff]"
                    : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)]"
                )}
                aria-hidden="true"
              >
                {config.icon}
              </span>

              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-[background-color,border-color,transform] duration-300 group-active:scale-90",
                  isSelected
                    ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple)]"
                    : "border-[var(--kyu-border-strong)] bg-transparent"
                )}
                aria-hidden="true"
              />
            </div>

            <span className="flex flex-col gap-0.5">
              <span
                className={cn(
                  "text-sm font-semibold",
                  isSelected
                    ? "text-[#30278f]"
                    : "text-[var(--kyu-ink)]"
                )}
              >
                {config.label}
              </span>
              <span className="text-xs leading-relaxed text-[var(--kyu-muted)]">
                {config.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
