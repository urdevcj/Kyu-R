import { useState } from "react";
import KyuIcon from "@/components/icons";
import { useModal } from "@/hooks/useModal";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Button from "@/components/ui/Button";

const SHIELD_ICON = <KyuIcon name="shield" className="h-5 w-5" />;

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
          <KyuIcon name="warning" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--md-sys-color-on-error-container)]" />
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