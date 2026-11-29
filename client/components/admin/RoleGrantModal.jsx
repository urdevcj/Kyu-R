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
        "flex w-full flex-col gap-1.5 rounded-xl border-2 p-3 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-1",
        isSelected
          ? "border-fuchsia-500 bg-gradient-to-r from-pink-500/5 via-fuchsia-500/5 to-violet-500/5 dark:border-fuchsia-400 dark:from-pink-400/10 dark:via-fuchsia-400/10 dark:to-violet-400/10"
          : "border-neutral-200 bg-white hover:border-fuchsia-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-fuchsia-400/40"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-sm font-semibold",
            isSelected
              ? "text-fuchsia-700 dark:text-fuchsia-300"
              : "text-neutral-900 dark:text-neutral-50"
          )}
        >
          {config.label}
        </span>

        <span
          className={cn(
            "h-3 w-3 shrink-0 rounded-full border-2 transition-colors",
            isSelected
              ? "border-fuchsia-600 bg-gradient-to-r from-pink-500 via-fuchsia-600 to-violet-600"
              : "border-neutral-300 dark:border-neutral-600"
          )}
          aria-hidden="true"
        />
      </div>

      <p className="text-xs leading-snug text-neutral-500 dark:text-neutral-400">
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
        <div className="flex items-center gap-3 rounded-lg border border-neutral-100 bg-neutral-50 px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-800/50">
          <Avatar
            src={user.avatarUrl}
            name={user.displayName ?? "Unknown"}
            size="sm"
          />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">
              {user.displayName ?? "Unknown"}
            </span>
            <span className="truncate text-xs text-neutral-400 dark:text-neutral-500">
              @{user.username ?? "unknown"}
            </span>
          </div>
        </div>

        {/* Role options */}
        {availableRoles.length === 0 ? (
          <p className="py-2 text-center text-sm text-neutral-400 dark:text-neutral-500">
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
        <div className="flex items-center justify-end gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="primary"
            size="sm"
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