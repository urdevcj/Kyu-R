import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";

const variantStyles = {
  // Inline field error — sits beneath a form input
  field: {
    wrapper: "",
    icon:    "text-[var(--kyu-error)]",
    text:    "text-xs text-[var(--kyu-error)]",
  },
  // Inline section error — a contained block within a form or panel
  inline: {
    wrapper:
      "rounded-xl border border-[var(--kyu-error)]/25 bg-[var(--kyu-coral-soft)] px-3 py-2.5",
    icon:    "text-[var(--kyu-error)]",
    text:    "text-sm text-[var(--kyu-error)]",
  },
  // Banner error — full-width, sits at the top of a page or modal
  banner: {
    wrapper:
      "w-full rounded-2xl border border-[var(--kyu-error)]/25 bg-[var(--kyu-coral-soft)] px-4 py-3",
    icon:    "text-[var(--kyu-error)]",
    text:    "text-sm font-medium text-red-700 dark:text-red-400",
  },
};

const FieldErrorIcon = () => <KyuIcon name="error" className="h-3.5 w-3.5 shrink-0" />;

const BannerErrorIcon = () => <KyuIcon name="error" className="h-4 w-4 shrink-0" />;

const ErrorMessage = ({
  message,
  messages,
  variant = "field",
  dismissable = false,
  onDismiss,
  id,
  className,
}) => {
  // Nothing to render if no message content is provided.
  if (!message && (!messages || messages.length === 0)) return null;

  const styles = variantStyles[variant];

  // Multiple messages are only meaningful in inline and banner variants —
  // a field error is always a single string below one input.
  const messageList =
    messages && messages.length > 0
      ? messages
      : message
      ? [message]
      : [];

  const isList = messageList.length > 1;
  const isField = variant === "field";

  return (
    <div
      id={id}
      role="alert"
      aria-live="assertive"
      aria-atomic={!isList}
      className={cn(
        "flex items-start gap-2",
        styles.wrapper,
        // Dismissable banners need space for the close button
        dismissable && !isField && "pr-10 relative",
        className
      )}
    >
      {/* Icon — filled for field, outlined for inline and banner */}
      <span className={cn("mt-0.5 leading-none", styles.icon)}>
        {isField ? <FieldErrorIcon /> : <BannerErrorIcon />}
      </span>

      {/* Message content */}
      <div className="flex-1 min-w-0">
        {isList ? (
          // Multiple errors — rendered as a list so screen readers
          // announce each one distinctly.
          <ul className="list-none flex flex-col gap-1">
            {messageList.map((msg, i) => (
              <li key={i} className={cn("leading-snug", styles.text)}>
                {msg}
              </li>
            ))}
          </ul>
        ) : (
          <p className={cn("leading-snug", styles.text)}>
            {messageList[0]}
          </p>
        )}
      </div>

      {/* Dismiss button — banner variant only */}
      {dismissable && !isField && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className={cn(
            "absolute right-3 top-3 rounded-md p-0.5",
            "text-red-400 hover:text-red-600 hover:bg-red-100",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
            "transition-colors duration-150",
            "dark:text-red-500 dark:hover:text-red-300 dark:hover:bg-red-900"
          )}
        >
          <KyuIcon name="close" className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;