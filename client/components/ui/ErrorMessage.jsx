import { cn } from "@/utils/cn";

const variantStyles = {
  // Inline field error — sits beneath a form input
  field: {
    wrapper: "",
    icon:    "text-red-500 dark:text-red-400",
    text:    "text-xs text-red-600 dark:text-red-400",
  },
  // Inline section error — a contained block within a form or panel
  inline: {
    wrapper:
      "rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 dark:border-red-800 dark:bg-red-950",
    icon:    "text-red-500 dark:text-red-400",
    text:    "text-sm text-red-700 dark:text-red-400",
  },
  // Banner error — full-width, sits at the top of a page or modal
  banner: {
    wrapper:
      "w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-800 dark:bg-red-950",
    icon:    "text-red-500 dark:text-red-400",
    text:    "text-sm font-medium text-red-700 dark:text-red-400",
  },
};

const FieldErrorIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    fill="currentColor"
    aria-hidden="true"
    className="h-3.5 w-3.5 shrink-0"
  >
    <path
      fillRule="evenodd"
      d="M8 1.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13zM0 8a8 8 0 1116 0A8 8 0 010 8zm7.25-3.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7a1 1 0 100-2 1 1 0 000 2z"
      clipRule="evenodd"
    />
  </svg>
);

const BannerErrorIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-4 w-4 shrink-0"
  >
    <circle cx="8" cy="8" r="6" />
    <path d="M8 5v3.5M8 11v.5" />
  </svg>
);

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
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            aria-hidden="true"
            className="h-3.5 w-3.5"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;