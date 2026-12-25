import { useState } from "react";
import KyuIcon from "@/components/icons";
import { grantRole, replaceRole } from "@/services/admin.service";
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
      "Full admin access. Developer cannot be combined with Teacher; use a confirmed role replacement when needed.",
    variant: "error",
    consequence: "Adds Developer access with its Researcher and Student inheritance.",
  },
};

function RoleOption({ role, config, isSelected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(role)}
      aria-pressed={isSelected}
      className={cn(
        "flex min-h-12 w-full flex-col gap-2 rounded-[1.125rem] border p-4 text-left transition-[background-color,border-color,box-shadow] duration-[140ms]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2",
        isSelected
          ? "border-[var(--kyu-purple)] bg-[var(--kyu-teal-soft)] shadow-[var(--shadow-card)]"
          : "border-[var(--kyu-border)] bg-[var(--color-bg-muted)] hover:border-[var(--kyu-border-strong)] hover:bg-[var(--color-bg-muted)]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-sm font-semibold",
            isSelected
              ? "text-[#145b46]"
              : "text-[var(--kyu-ink)]"
          )}
        >
          {config.label}
        </span>

        <span
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
            isSelected
              ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple)] text-[#fff]"
              : "border-[var(--kyu-border-strong)] bg-transparent"
          )}
          aria-hidden="true"
        >
          {isSelected && <KyuIcon name="check" className="size-3" />}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-[var(--kyu-muted)]">
        {config.description}
      </p>

      {isSelected && (
        <span className="flex items-start gap-2 rounded-[.625rem] bg-[#fff4d8] px-2.5 py-2 text-xs font-medium text-[#704900]">
          <KyuIcon name="warning" className="mt-0.5 size-4 shrink-0" />
          <span>{config.consequence}</span>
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

  const canReplaceTeacherWithDeveloper = user.roles?.includes(Roles.TEACHER) && !user.roles?.includes(Roles.DEVELOPER) && !user.roles?.includes("Panelist");
  const replacesTeacher = selectedRole === Roles.DEVELOPER && canReplaceTeacherWithDeveloper;

  async function handleGrant() {
    if (!selectedRole || loading) return;

    setLoading(true);
    try {
      if (replacesTeacher) {
        await replaceRole(user.id, Roles.TEACHER, Roles.DEVELOPER);
      } else {
        await grantRole(user.id, selectedRole);
      }
      addToast({
        variant: "success",
        message: replacesTeacher
          ? `Teacher replaced with Developer for ${user.displayName ?? "user"}.`
          : `${ROLE_CONFIG[selectedRole]?.label ?? selectedRole} granted to ${user.displayName ?? "user"}.`,
      });
      onSuccess(user.id, selectedRole, replacesTeacher ? Roles.TEACHER : null);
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
    (role) => !user.roles?.includes(role) || (role === Roles.DEVELOPER && canReplaceTeacherWithDeveloper)
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={replacesTeacher ? "Replace role" : "Grant role"}
      description={replacesTeacher
        ? `Confirm replacing Teacher with Developer for ${user.displayName ?? "this user"}. The change is applied atomically.`
        : `Select a role to grant to ${user.displayName ?? "this user"}.`}
      size="sm"
    >
      <div className="flex flex-col gap-4">
        {/* User identity */}
        <div className="flex items-center gap-3 rounded-[1.125rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-3 py-3">
          <Avatar
            src={user.avatarUrl}
            googlePhotoUrl={user.googlePhotoUrl}
            name={user.displayName ?? "Unknown"}
            size="sm"
          />
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="truncate text-sm font-medium text-[var(--kyu-ink)]">
              {user.displayName ?? "Unknown"}
            </span>
            <span className="truncate text-xs text-[var(--kyu-muted)]">
              @{user.username ?? "unknown"}
            </span>
          </div>
        </div>

        {/* Role options */}
        {availableRoles.length === 0 ? (
          <p className="py-2 text-center text-sm text-[var(--kyu-muted)]">
            This user already has all available roles.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {availableRoles.map((role) => {
              const config = ROLE_CONFIG[role];
              if (!config) return null;

              const optionConfig = role === Roles.DEVELOPER && canReplaceTeacherWithDeveloper
                ? { ...config, consequence: "Atomically replaces Teacher with Developer and grants its inherited Researcher and Student access." }
                : config;
              return (
                <RoleOption
                  key={role}
                  role={role}
                  config={optionConfig}
                  isSelected={selectedRole === role}
                  onSelect={setSelectedRole}
                />
              );
            })}
          </div>
        )}

        {user.roles?.includes(Roles.TEACHER) && user.roles?.includes("Panelist") && !user.roles?.includes(Roles.DEVELOPER) && (
          <p role="note" className="rounded-xl border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-3 py-2 text-xs leading-5 text-[var(--kyu-muted)]">
            Remove Panelist access using its separate Admin control before replacing Teacher with Developer.
          </p>
        )}

        {/* Footer */}
        <div className="flex flex-col-reverse gap-2 border-t border-[var(--kyu-border)] pt-3 sm:flex-row sm:justify-end">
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
            {replacesTeacher ? "Replace Teacher with Developer" : "Grant role"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}