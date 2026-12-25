import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const VARIANT_CONFIG = {
  error: {
    title: "Fix this before continuing",
    icon: "error",
    container: "border-[var(--kyu-error)]/25 bg-[var(--kyu-coral-soft)]",
    iconSurface: "bg-[var(--kyu-card)] text-[var(--kyu-error)]",
    text: "text-[var(--kyu-error)]",
  },
  warning: {
    title: "A quick check",
    icon: "warning",
    container: "border-[var(--kyu-warning)]/30 bg-[var(--color-warning-bg)]",
    iconSurface: "bg-[var(--kyu-card)] text-[var(--kyu-warning)]",
    text: "text-[var(--kyu-ink)]",
  },
  success: {
    title: "Looking good",
    icon: "checkCircle",
    container: "border-[var(--kyu-success)]/25 bg-[var(--kyu-teal-soft)]",
    iconSurface: "bg-[var(--kyu-card)] text-[var(--kyu-success)]",
    text: "text-[var(--kyu-ink)]",
  },
  info: {
    title: "For your information",
    icon: "info",
    container: "border-[var(--kyu-purple)]/25 bg-[var(--kyu-purple-soft)]",
    iconSurface: "bg-[var(--kyu-card)] text-[var(--kyu-purple)]",
    text: "text-[var(--kyu-ink)]",
  },
};

export default function ValidationFeedback({
  messages,
  variant = "error",
  title,
  className,
}) {
  const items = Array.isArray(messages) ? messages : messages ? [messages] : [];
  if (items.length === 0) return null;

  const config = VARIANT_CONFIG[variant] ?? VARIANT_CONFIG.error;
  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-atomic="true"
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-3.5 py-3.5 sm:px-4",
        config.container,
        className
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm",
          config.iconSurface
        )}
        aria-hidden="true"
      >
        <KyuIcon name={config.icon} className="h-4.5 w-4.5" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold leading-5 text-[var(--kyu-ink)]">
          {title || config.title}
        </p>
        {items.length === 1 ? (
          <p className={cn("mt-1 text-sm leading-5", config.text)}>
            {items[0]}
          </p>
        ) : (
          <ul className={cn("mt-1.5 flex list-disc flex-col gap-1 pl-4 text-sm leading-5 marker:text-current", config.text)}>
            {items.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
