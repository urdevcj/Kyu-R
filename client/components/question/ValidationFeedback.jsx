import { cn } from "@/utils/cn";

const ERROR_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 shrink-0 mt-0.5"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7 4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zm-1-9a.75.75 0 0 1 .75.75v4a.75.75 0 0 1-1.5 0v-4A.75.75 0 0 1 10 5z"
      clipRule="evenodd"
    />
  </svg>
);

const WARNING_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 shrink-0 mt-0.5"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
      clipRule="evenodd"
    />
  </svg>
);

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