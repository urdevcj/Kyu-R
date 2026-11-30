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
      <span className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">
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
                "flex min-h-16 items-center gap-3 rounded-[var(--md-sys-shape-corner-medium)] border px-3 py-3 text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]",
                isSelected
                  ? "border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-secondary-container)]"
                  : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-high)]",
                disabled && "cursor-not-allowed opacity-60"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                  isSelected
                    ? "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]"
                    : "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]"
                )}
              >
                {config.icon}
              </span>

              <div className="flex flex-col gap-0.5 min-w-0">
                <span
                  className={cn(
                    "text-xs font-semibold",
                    isSelected
                      ? "text-[var(--md-sys-color-on-secondary-container)]"
                      : "text-[var(--md-sys-color-on-surface)]"
                  )}
                >
                  {config.label}
                </span>
                <span className="text-xs leading-snug text-[var(--md-sys-color-on-surface-variant)]">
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