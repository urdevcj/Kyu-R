import { useState } from "react";
import { cn } from "@/utils/cn";
import { useToast } from "@/hooks/useToast";

const COPY_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M7 3.5A1.5 1.5 0 0 1 8.5 2h3.879a1.5 1.5 0 0 1 1.06.44l3.122 3.12A1.5 1.5 0 0 1 17 6.622V12.5a1.5 1.5 0 0 1-1.5 1.5h-1v-3.379a3 3 0 0 0-.879-2.121L10.5 5.379A3 3 0 0 0 8.379 4.5H7v-1z" />
    <path d="M4.5 6A1.5 1.5 0 0 0 3 7.5v9A1.5 1.5 0 0 0 4.5 18h7a1.5 1.5 0 0 0 1.5-1.5v-5.879a1.5 1.5 0 0 0-.44-1.06L9.44 6.439A1.5 1.5 0 0 0 8.378 6H4.5z" />
  </svg>
);

const CHECK_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z"
      clipRule="evenodd"
    />
  </svg>
);

export default function RoomCodeDisplay({ code, size = "default", className }) {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (copied) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API blocked — fall back to a toast with the code.
      addToast({
        variant: "info",
        message: `Room code: ${code}`,
      });
    }
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2",
        className
      )}
    >
      <span
        className={cn(
          "text-xs font-medium uppercase tracking-widest text-neutral-400 dark:text-neutral-500"
        )}
      >
        Room code
      </span>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "Copied!" : `Copy room code ${code}`}
        className={cn(
          "group flex min-h-14 items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-high)] px-5 py-3 shadow-sm transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-[var(--md-sys-color-primary)] hover:shadow-md active:translate-y-0",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)]",
          size === "default" && "px-6 py-3",
          size === "compact" && "px-4 py-2",
          copied
            ? "border-correct/40 bg-correct/5 dark:border-correct/30 dark:bg-correct/10"
            : "border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-high)] hover:border-[var(--md-sys-color-primary)]"
        )}
      >
        <span
          className={cn(
            "font-mono text-[clamp(1.65rem,6vw,2.1rem)] font-bold tracking-[0.2em] tabular-nums text-[var(--md-sys-color-on-surface)]",
            size === "default" && "text-3xl",
            size === "compact" && "text-xl",
            copied
              ? "text-correct"
              : "text-neutral-900 dark:text-neutral-50"
          )}
        >
          {code}
        </span>

        <span
          className={cn(
            "transition-colors",
            copied
              ? "text-correct"
              : "text-neutral-400 group-hover:text-brand dark:text-neutral-500 dark:group-hover:text-brand"
          )}
        >
          {copied ? CHECK_ICON : COPY_ICON}
        </span>
      </button>

      <span
        aria-live="polite"
        className={cn(
          "text-xs transition-opacity duration-200",
          copied
            ? "text-correct opacity-100"
            : "opacity-0 select-none"
        )}
      >
        Copied to clipboard
      </span>
    </div>
  );
}