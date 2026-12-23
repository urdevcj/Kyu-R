import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const PUBLIC_ICON = <KyuIcon name="globe" className="h-4 w-4" />;

const PRIVATE_ICON = <KyuIcon name="lock" className="h-4 w-4" />;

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