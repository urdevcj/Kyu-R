import { cn } from "@/utils/cn";

const PUBLIC_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM4.332 8.027a6.012 6.012 0 0 1 1.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 0 1 9 7.5V8a2 2 0 0 0 4 0 2 2 0 0 1 1.523-1.943A5.977 5.977 0 0 1 16 10c0 .34-.028.675-.083 1H15a2 2 0 0 0-2 2v2.197A5.973 5.973 0 0 1 10 16v-2a2 2 0 0 0-2-2 2 2 0 0 1-2-2 2 2 0 0 0-1.668-1.973z"
      clipRule="evenodd"
    />
  </svg>
);

const PRIVATE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1zm3 8V5.5a3 3 0 1 0-6 0V9h6z"
      clipRule="evenodd"
    />
  </svg>
);

const OPTION_CONFIG = {
  public: {
    label: "Public",
    description: "Discoverable via Quick Join.",
    icon: PUBLIC_ICON,
    value: true,
  },
  private: {
    label: "Private",
    description: "Room code only.",
    icon: PRIVATE_ICON,
    value: false,
  },
};

export default function RoomVisibilityToggle({
  value,
  onChange,
  disabled = false,
  className,
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
        Visibility
      </span>

      <div
        role="radiogroup"
        aria-label="Room visibility"
        className="grid grid-cols-2 gap-2"
      >
        {Object.entries(OPTION_CONFIG).map(([key, config]) => {
          const isSelected = value === config.value;

          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => !disabled && onChange(config.value)}
              disabled={disabled}
              className={cn(
                "flex min-h-[64px] items-center gap-2.5 rounded-xl border-2 px-3 py-3 text-left shadow-sm transition-all",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1",
                isSelected
                  ? "border-fuchsia-400 bg-gradient-to-br from-pink-50/90 via-fuchsia-50/70 to-violet-50/90 shadow-[0_5px_16px_rgb(192_38_211/0.08)] dark:border-fuchsia-700 dark:from-pink-950/30 dark:via-fuchsia-950/25 dark:to-violet-950/30"
                  : "border-neutral-200 bg-white hover:border-brand/40 hover:bg-brand/5 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-brand/30",
                disabled && "cursor-not-allowed opacity-60"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                  isSelected
                    ? "bg-brand-gradient text-white shadow-sm shadow-fuchsia-500/20"
                    : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
                )}
              >
                {config.icon}
              </span>

              <div className="flex flex-col gap-0.5 min-w-0">
                <span
                  className={cn(
                    "text-xs font-semibold",
                    isSelected
                      ? "text-brand dark:text-brand/90"
                      : "text-neutral-900 dark:text-neutral-50"
                  )}
                >
                  {config.label}
                </span>
                <span className="text-xs leading-tight text-neutral-400 dark:text-neutral-500">
                  {config.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}