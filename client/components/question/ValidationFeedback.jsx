import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const ERROR_ICON = <KyuIcon name="error" className="mt-0.5 h-4 w-4 shrink-0" />;

const WARNING_ICON = <KyuIcon name="warning" className="mt-0.5 h-4 w-4 shrink-0" />;

const VARIANT_CONFIG = {
  error: {
    container:
      "border-error/30 bg-error/5 dark:border-error/20 dark:bg-error/10",
    icon: "text-error",
    text: "text-error dark:text-error/90",
    icon: ERROR_ICON,
    iconColor: "text-error",
  },
  warning: {
    container:
      "border-warning/30 bg-warning/5 dark:border-warning/20 dark:bg-warning/10",
    icon: WARNING_ICON,
    iconColor: "text-warning dark:text-warning/90",
    text: "text-warning-dark dark:text-warning/90",
  },
};

export default function ValidationFeedback({
  messages,
  variant = "error",
  className,
}) {
  if (!messages || messages.length === 0) return null;

  const config = VARIANT_CONFIG[variant] ?? VARIANT_CONFIG.error;
  const isSingle = messages.length === 1;

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "rounded-xl border px-4 py-3",
        config.container,
        className
      )}
    >
      {isSingle ? (
        <div className="flex gap-2.5">
          <span className={config.iconColor}>{config.icon}</span>
          <p className={cn("text-sm leading-snug", config.text)}>
            {messages[0]}
          </p>
        </div>
      ) : (
        <div className="flex gap-2.5">
          <span className={cn(config.iconColor, "mt-0.5")}>{config.icon}</span>
          <ul className="flex flex-col gap-1.5">
            {messages.map((message, i) => (
              <li
                key={i}
                className={cn("text-sm leading-snug", config.text)}
              >
                {message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}