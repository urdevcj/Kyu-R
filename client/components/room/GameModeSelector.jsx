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
              "flex flex-col gap-2 rounded-xl border-2 p-4 text-left shadow-sm transition-all",
              "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
              "min-h-[2.75rem]",
              isSelected
                ? "border-fuchsia-400 bg-gradient-to-br from-pink-50/90 via-fuchsia-50/70 to-violet-50/90 shadow-[0_0.375rem_1.125rem_rgb(192_38_211/0.08)] dark:border-fuchsia-700 dark:from-fuchsia-950/30 dark:via-fuchsia-950/20 dark:to-violet-950/30"
                : "border-neutral-200 bg-white hover:border-brand/40 hover:bg-brand/5 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-brand/30",
              disabled && "cursor-not-allowed opacity-60"
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-lg",
                  isSelected
                    ? "bg-brand-gradient text-white shadow-sm shadow-fuchsia-500/20"
                    : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
                )}
                aria-hidden="true"
              >
                {config.icon}
              </span>

              <span
                className={cn(
                  "h-3 w-3 shrink-0 rounded-full border-2 transition-colors",
                  isSelected
                    ? "border-fuchsia-500 bg-brand-gradient"
                    : "border-neutral-300 bg-transparent dark:border-neutral-600"
                )}
                aria-hidden="true"
              />
            </div>

            <span className="flex flex-col gap-0.5">
              <span
                className={cn(
                  "text-sm font-semibold",
                  isSelected
                    ? "text-brand dark:text-brand/90"
                    : "text-neutral-900 dark:text-neutral-50"
                )}
              >
                {config.label}
              </span>
              <span className="text-xs leading-snug text-neutral-500 dark:text-neutral-400">
                {config.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
