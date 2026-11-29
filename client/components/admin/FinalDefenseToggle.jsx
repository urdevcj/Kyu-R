import { useState } from "react";
import { useModal } from "@/hooks/useModal";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

const SHIELD_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M9.661 2.237a.531.531 0 0 1 .678 0 11.947 11.947 0 0 0 7.078 2.749.5.5 0 0 1 .479.425c.069.52.104 1.05.104 1.589 0 5.162-3.26 9.563-7.834 11.256a.48.48 0 0 1-.332 0C5.26 16.564 2 12.163 2 7c0-.538.035-1.069.104-1.589a.5.5 0 0 1 .48-.425 11.947 11.947 0 0 0 7.077-2.749z"
      clipRule="evenodd"
    />
  </svg>
);

export default function FinalDefenseToggle({
  enabled,
  onToggled,
  className,
  canManage = true,
}) {
  const { openModal, closeModal } = useModal();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);

  function handleToggleRequest() {
    const turningOn = !enabled;

    openModal("confirm", {
      title: turningOn ? "Enable Final Defense mode" : "Disable Final Defense mode",
      description: turningOn
        ? "Final Defense mode restricts access to panelists and allowlisted testers only. All other users will be blocked from joining or creating rooms. Enable this before your thesis defense begins."
        : "Disabling Final Defense mode will restore normal access for all users. Only do this after your defense is complete.",
      confirmLabel: turningOn ? "Enable" : "Disable",
      confirmVariant: turningOn ? "primary" : "destructive",
      onConfirm: async () => {
        setLoading(true);
        try {
          if (typeof onToggled !== "function") throw new Error("Final Defense mode update is unavailable.");
          const saved = await onToggled(!enabled);
          if (saved === false) throw new Error("Could not update Final Defense mode.");
          closeModal();
          addToast({
            variant: turningOn ? "success" : "info",
            message: turningOn
              ? "Final Defense mode enabled. Only panelists and allowlisted testers can access the platform."
              : "Final Defense mode disabled. Normal access restored.",
          });
        } catch (err) {
          closeModal();
          addToast({
            variant: "error",
            message: err.message ?? "Failed to update Final Defense mode.",
          });
        } finally {
          setLoading(false);
        }
      },
    });
  }

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-[var(--md-sys-shape-corner-large)] border p-4 sm:p-5",
        enabled
          ? "border-[var(--md-sys-color-primary)]/40 bg-[var(--md-sys-color-primary-container)]/45"
          : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)]",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
            enabled
              ? "bg-[var(--md-sys-color-primary)]/12 text-[var(--md-sys-color-primary)]"
              : "bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]"
          )}
        >
          {SHIELD_ICON}
        </span>

        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
              Final Defense mode
            </span>
            {enabled && (
              <span className="flex h-2 w-2 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
            )}
          </div>
          <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {enabled
              ? "Active — platform access restricted to panelists and allowlisted testers."
              : "Disabled — platform is accessible to all users normally."}
          </p>
        </div>
      </div>

      {/* Warning when enabling */}
      {!enabled && (
        <div className="flex gap-2.5 rounded-lg border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)]/45 px-3 py-2.5">
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-4 w-4 shrink-0 mt-0.5 text-[var(--md-sys-color-on-error-container)]"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z"
              clipRule="evenodd"
            />
          </svg>
          <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-error-container)]">
            Enabling this will immediately block all non-panelist, non-allowlisted
            users from accessing the platform. Only use during your thesis defense.
          </p>
        </div>
      )}

      {!canManage && (
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Only Developer accounts can change Final Defense mode.
        </p>
      )}

      <Button
        type="button"
        variant={enabled ? "ghost" : "primary"}
        size="sm"
        loading={loading}
        disabled={loading || !canManage}
        onClick={handleToggleRequest}
        className={cn(
          "w-full sm:w-fit",
          enabled && "text-[var(--md-sys-color-error)] hover:bg-[var(--md-sys-color-error)]/10 hover:text-[var(--md-sys-color-error)]"
        )}
      >
        {enabled ? "Disable Final Defense mode" : "Enable Final Defense mode"}
      </Button>
    </div>
  );
}