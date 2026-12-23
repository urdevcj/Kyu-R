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
              "group flex min-h-36 flex-col gap-3 rounded-[var(--md-sys-shape-corner-large)] border p-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out motion-safe:hover:-translate-y-1 hover:shadow-md",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]",
              
              isSelected
                ? "border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)]"
                : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-high)]",
              disabled && "cursor-not-allowed opacity-60"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105",
                  isSelected
                    ? "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]"
                    : "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]"
                )}
                aria-hidden="true"
              >
                {config.icon}
              </span>

              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-[background-color,border-color,transform] duration-300 group-active:scale-90",
                  isSelected
                    ? "border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary)]"
                    : "border-[var(--md-sys-color-outline)] bg-transparent"
                )}
                aria-hidden="true"
              />
            </div>

            <span className="flex flex-col gap-0.5">
              <span
                className={cn(
                  "text-sm font-semibold",
                  isSelected
                    ? "text-[var(--md-sys-color-on-primary-container)]"
                    : "text-[var(--md-sys-color-on-surface)]"
                )}
              >
                {config.label}
              </span>
              <span className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
                {config.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
