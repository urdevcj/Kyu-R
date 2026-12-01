import { GAME_MODES } from "@/utils/constants";
import { cn } from "@/utils/cn";

const MODE_CONFIG = {
  [GAME_MODES.RUSH]: {
    label: "Rush",
    description:
      "Everyone answers the same question at the same time. Server controls the pace.",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5z"
          clipRule="evenodd"
        />
      </svg>
    ),
  },
  [GAME_MODES.NORMAL]: {
    label: "Normal",
    description:
      "Players race through questions independently in their own randomized order.",
    icon: (
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M10 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM1.49 15.326a.78.78 0 0 1-.358-.442 3 3 0 0 1 4.308-3.516 6.484 6.484 0 0 0-1.905 3.959c-.023.222-.014.442.025.654a4.97 4.97 0 0 1-2.07-.655zM16.44 15.98a4.97 4.97 0 0 0 2.07-.654.78.78 0 0 0 .357-.442 3 3 0 0 0-4.308-3.517 6.484 6.484 0 0 1 1.907 3.96 2.32 2.32 0 0 1-.026.654zM18 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM5.304 16.19a.844.844 0 0 1-.277-.71 5 5 0 0 1 9.947 0 .843.843 0 0 1-.277.71A6.975 6.975 0 0 1 10 18a6.974 6.974 0 0 1-4.696-1.81z" />
      </svg>
    ),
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
