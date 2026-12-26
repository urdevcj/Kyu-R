import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const variantStyles = {
  // Compact feedback directly beneath the field that needs attention.
  field: {
    wrapper: "gap-1.5 pl-0.5",
    icon: "mt-0.5 text-[var(--kyu-error)]",
    iconSize: "h-3.5 w-3.5",
    text: "text-xs font-medium text-[var(--kyu-error)]",
  },
  // A contained error related to one section, panel, or task.
  inline: {
    wrapper:
      "w-full rounded-xl border border-[color-mix(in_srgb,var(--kyu-error)_24%,var(--kyu-border))] bg-[var(--kyu-coral-soft)] px-3.5 py-3 shadow-[0_1px_2px_color-mix(in_srgb,var(--kyu-error)_5%,transparent)] sm:px-4",
    icon:
      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[color-mix(in_srgb,var(--kyu-error)_15%,var(--kyu-border))] bg-[color-mix(in_srgb,var(--kyu-error)_8%,var(--kyu-card))] text-[var(--kyu-error)]",
    iconSize: "h-4 w-4",
    text: "text-sm leading-relaxed text-[var(--kyu-ink)]",
  },
  // A prominent, full-width error for page-level or form-level failures.
  banner: {
    wrapper:
      "w-full rounded-2xl border border-[color-mix(in_srgb,var(--kyu-error)_30%,var(--kyu-border))] bg-[var(--kyu-coral-soft)] px-4 py-3.5 shadow-[0_2px_0_color-mix(in_srgb,var(--kyu-error)_7%,transparent)] sm:px-5 sm:py-4",
    icon:
      "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--kyu-error)_17%,var(--kyu-border))] bg-[color-mix(in_srgb,var(--kyu-error)_9%,var(--kyu-card))] text-[var(--kyu-error)]",
    iconSize: "h-[1.125rem] w-[1.125rem]",
    text: "text-sm font-medium leading-relaxed text-[var(--kyu-ink)]",
  },
};

const ErrorMessage = ({
  message,
  messages,
  variant = "field",
  dismissable = false,
  dismissible,
  onDismiss,
  id,
  className,
}) => {
  const messageList = Array.isArray(messages) && messages.length > 0
    ? messages.filter((item) => item !== null && item !== undefined && item !== "")
    : message !== null && message !== undefined && message !== ""
      ? [message]
      : [];

  if (messageList.length === 0) return null;

  const safeVariant = variantStyles[variant] ? variant : "field";
  const styles = variantStyles[safeVariant];
  const isField = safeVariant === "field";
  const isList = messageList.length > 1;
  const canDismiss = (dismissible ?? dismissable) && !isField && typeof onDismiss === "function";

  return (
    <div
      id={id}
      role="alert"
      aria-atomic="true"
      data-error-message
      data-variant={safeVariant}
      className={cn(
        "kyu-error-message relative flex min-w-0 items-start gap-2.5 text-left",
        styles.wrapper,
        isField && "gap-1.5",
        canDismiss && "pr-12 sm:pr-14",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("kyu-error-message-icon shrink-0", styles.icon)}
      >
        <KyuIcon name="error" className={cn("block", styles.iconSize)} />
      </span>

      <div className="min-w-0 flex-1 self-center">
        {isList ? (
          <ul className={cn(
            "flex min-w-0 flex-col gap-1.5",
            styles.text,
            "list-disc pl-4 marker:text-[var(--kyu-error)]"
          )}>
            {messageList.map((item, index) => (
              <li key={index} className="break-words pl-0.5">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className={cn("break-words", styles.text)}>
            {messageList[0]}
          </p>
        )}
      </div>

      {canDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className={cn(
            "absolute right-1 top-1 inline-flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-xl",
            "text-[var(--kyu-muted)] transition-[color,background-color,transform] duration-150 ease-out",
            "hover:bg-[color-mix(in_srgb,var(--kyu-error)_10%,transparent)] hover:text-[var(--kyu-error)]",
            "active:scale-95",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-error)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-coral-soft)]",
            "motion-reduce:transition-none motion-reduce:active:transform-none"
          )}
        >
          <KyuIcon name="close" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
