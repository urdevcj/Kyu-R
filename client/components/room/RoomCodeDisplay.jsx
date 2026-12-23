import { useState } from "react";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";
import { useToast } from "@/hooks/useToast";

const COPY_ICON = <KyuIcon name="copy" className="h-4 w-4" />;

const CHECK_ICON = <KyuIcon name="check" className="h-4 w-4" />;

export default function RoomCodeDisplay({ code, size = "default", inviteHref, className }) {
  const { addToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);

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

  async function handleCopyInvite() {
    if (!inviteHref || typeof window === "undefined") return;

    const inviteUrl = new URL(inviteHref, window.location.origin).toString();
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2000);
    } catch {
      addToast({
        variant: "info",
        message: `Invite link: ${inviteUrl}`,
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
        Copied room code
      </span>

      {inviteHref && (
        <div className="mt-1 flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={handleCopyInvite}
            aria-label={inviteCopied ? "Invite link copied" : "Copy invite link"}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-4 text-sm font-semibold text-[var(--md-sys-color-primary)] transition-colors hover:bg-[var(--md-sys-color-primary-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2"
          >
            {inviteCopied ? CHECK_ICON : COPY_ICON}
            {inviteCopied ? "Invite link copied" : "Copy invite link"}
          </button>
          <p aria-live="polite" className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            {inviteCopied ? "Ready to share." : "Send this link to invite a player directly."}
          </p>
        </div>
      )}
    </div>
  );
}