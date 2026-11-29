import { useState } from "react";
import { grantRole } from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import { Roles } from "@/utils/roles";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";

const ROLE_CONFIG = {
  [Roles.RESEARCHER]: {
    label: "Researcher",
    description:
      "Access to analytics dashboard and aggregated research data. Adds Student unless the account already holds Teacher.",
    variant: "brand",
    consequence: "Grants analytics access.",
  },
  [Roles.TEACHER]: {
    label: "Teacher",
    description:
      "Higher room cap. Removes Student role — Teacher and Student cannot coexist.",
    variant: "success",
    consequence: "Removes Student role.",
  },
  [Roles.DEVELOPER]: {
    label: "Developer",
    description:
      "Full admin access. Adds Researcher and adds Student unless the account already holds Teacher.",
    variant: "error",
    consequence: "Grants full platform access while preserving an existing Teacher role.",
  },
};

function RoleOption({ role, config, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(role)}
      aria-pressed={isSelected}
      className={cn(
        "flex min-h-12 w-full flex-col gap-2 rounded-[var(--md-sys-shape-corner-large)] border p-4 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring-color)] focus-visible:ring-offset-1",
        isSelected
          ? "border-[var(--color-brand)] bg-[var(--color-brand)]/5"
          : "border-[var(--color-border)] bg-[var(--color-bg)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-subtle)]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-sm font-semibold",
            isSelected
              ? "text-[var(--color-brand)]"
              : "text-[var(--color-text)]"
          )}
        >
          {config.label}
        </span>

        <span
          className={cn(
            "h-3 w-3 shrink-0 rounded-full border-2 transition-colors",
            isSelected
              ? "border-[var(--color-brand)] bg-[var(--color-brand)]"
              : "border-[var(--color-border-strong)]"
          )}
          aria-hidden="true"
        />
      </div>

      <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
        {config.description}
      </p>

      {isSelected && (
        <span className="text-xs font-medium text-warning">
          ⚠ {config.consequence}
        </span>
      )}
    </button>
  );
}

export default function RoleGrantModal({
  isOpen,
  user,
  grantableRoles,
  onSuccess,
  onClose,
}) {
  const { addToast } = useToast();
  const [selectedRole, setSelectedRole] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleClose() {
    setSelectedRole(null);
    onClose();
  }

  async function handleGrant() {
    if (!selectedRole || loading) return;

    setLoading(true);
    try {
      await grantRole(user.id, selectedRole);
      addToast({
        variant: "success",
        message: `${ROLE_CONFIG[selectedRole]?.label ?? selectedRole} granted to ${user.displayName ?? "user"}.`,
      });
      onSuccess(user.id, selectedRole);
      handleClose();
    } catch (err) {
      addToast({
        variant: "error",
        message: err.message ?? "Failed to grant role. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  const availableRoles = grantableRoles.filter(
    (role) => !user.roles?.includes(role)
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Grant role"
      description={`Select a role to grant to ${user.displayName ?? "this user"}.`}
      size="sm"
    >
      <div className="flex flex-col gap-4">
        {/* User identity */}
        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3 py-3">
          <Avatar
            src={user.avatarUrl}
            name={user.displayName ?? "Unknown"}
            size="sm"
          />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="truncate text-sm font-medium text-[var(--color-text)]">
              {user.displayName ?? "Unknown"}
            </span>
            <span className="truncate text-xs text-[var(--color-text-subtle)]">
              @{user.username ?? "unknown"}
            </span>
          </div>
        </div>

        {/* Role options */}
        {availableRoles.length === 0 ? (
          <p className="py-2 text-center text-sm text-[var(--color-text-subtle)]">
            This user already has all available roles.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {availableRoles.map((role) => {
              const config = ROLE_CONFIG[role];
              if (!config) return null;

              return (
                <RoleOption
                  key={role}
                  role={role}
                  config={config}
                  isSelected={selectedRole === role}
                  onSelect={setSelectedRole}
                />
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2 border-t border-[var(--md-sys-color-outline-variant)] pt-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            size="md"
            className="w-full sm:w-fit"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            size="md"
            className="w-full sm:w-fit"
            onClick={handleGrant}
            loading={loading}
            disabled={loading || !selectedRole || availableRoles.length === 0}
          >
            Grant role
          </Button>
        </div>
      </div>
    </Modal>
  );
}