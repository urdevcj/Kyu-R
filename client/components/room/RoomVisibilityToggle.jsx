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
      <span className="text-sm font-medium text-[var(--kyu-ink)]">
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
                "group flex min-h-16 items-center gap-3 rounded-[.875rem] border px-3 py-3 text-left transition-[color,background-color,border-color]",
                "focus-visible:enabled:outline-none focus-visible:enabled:bg-[var(--kyu-purple-hover)] focus-visible:enabled:text-white focus-visible:enabled:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)]",
                isSelected
                  ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple)] text-white"
                  : "border-[var(--kyu-border)] bg-[var(--kyu-card)] text-[var(--kyu-ink)] hover:enabled:border-[var(--kyu-purple)] hover:enabled:bg-[var(--kyu-purple-hover)] hover:enabled:text-white active:enabled:border-[var(--kyu-purple)] active:enabled:bg-[var(--kyu-purple-pressed)] active:enabled:text-white",
                disabled && "cursor-not-allowed opacity-60 disabled:border-[var(--kyu-border)] disabled:bg-[var(--color-bg-muted)] disabled:text-[var(--kyu-disabled)]"
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                  isSelected
                    ? "bg-white/15 text-white group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
                    : "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)] group-hover:bg-white/15 group-hover:text-white group-active:bg-white/15 group-active:text-white group-focus-visible:bg-white/15 group-focus-visible:text-white group-disabled:bg-[var(--color-bg-muted)] group-disabled:text-[var(--kyu-disabled)]"
                )}
              >
                {config.icon}
              </span>

              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs font-semibold">{config.label}</span>
                <span className="text-xs leading-snug text-current/80">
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
