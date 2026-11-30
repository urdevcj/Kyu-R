import { useState } from "react";
import { searchUsers } from "@/services/user.service";
import { grantRole, revokeRole } from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import { Roles } from "@/utils/roles";
import { cn } from "@/utils/cn";
import Input from "@/components/ui/Input";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import RoleGrantModal from "@/components/admin/RoleGrantModal";

const ROLE_CONFIG = {
  [Roles.DEVELOPER]: { label: "Developer", variant: "error" },
  [Roles.RESEARCHER]: { label: "Researcher", variant: "brand" },
  [Roles.TEACHER]: { label: "Teacher", variant: "success" },
  [Roles.STUDENT]: { label: "Student", variant: "default" },
};

const GRANTABLE_ROLES = [Roles.RESEARCHER, Roles.TEACHER, Roles.DEVELOPER];

function UserRow({ user, onGrant, onRevoke, revoking }) {
  const nonStudentRoles = user.roles?.filter((r) => r !== Roles.STUDENT) ?? [];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-[var(--md-sys-color-surface-container)]">
      <Avatar
        src={user.avatarUrl}
        gravatarUrl={user.gravatarUrl}
        googlePhotoUrl={user.googlePhotoUrl}
        name={user.displayName ?? "Unknown"}
        size="sm"
      />

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <span className="truncate text-sm font-medium text-[var(--md-sys-color-on-surface)]">
          {user.displayName ?? "Unknown"}
        </span>
        <span className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
          @{user.username ?? "unknown"}
        </span>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0">
        {user.roles?.map((role) => {
          const config = ROLE_CONFIG[role];
          if (!config) return null;

          const isRevocable =
            role !== Roles.STUDENT && role !== Roles.DEVELOPER;

          return (
            <div key={role} className="flex items-center gap-1">
              <Badge variant={config.variant} style="subtle" size="sm">
                {config.label}
              </Badge>

              {isRevocable && (
                <button
                  type="button"
                  onClick={() => onRevoke(user.id, role)}
                  disabled={revoking === `${user.id}:${role}`}
                  aria-label={`Revoke ${config.label} from ${user.displayName ?? "user"}`}
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded-full text-neutral-400 transition-colors",
                    "hover:bg-error/10 hover:text-error",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring-color)]",
                    "dark:text-neutral-500 dark:hover:bg-error/10 dark:hover:text-error",
                    revoking === `${user.id}:${role}` && "cursor-not-allowed opacity-40"
                  )}
                >
                  {revoking === `${user.id}:${role}` ? (
                    <Spinner size="xs" color="neutral" />
                  ) : (
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden="true">
                      <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  )}
                </button>
              )}
            </div>
          );
        })}

        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => onGrant(user)}
        >
          + Role
        </Button>
      </div>
    </div>
  );
}

export default function UserRoleManager({ className }) {
  const { addToast } = useToast();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [revoking, setRevoking] = useState(null);
  const [grantTarget, setGrantTarget] = useState(null);
  const [debounceTimer, setDebounceTimer] = useState(null);

  function handleQueryChange(e) {
    const value = e.target.value;
    setQuery(value);
    clearTimeout(debounceTimer);

    if (!value.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const users = await searchUsers(value.trim());
        setResults(users);
      } catch {
        addToast({ variant: "error", message: "Search failed. Please try again." });
      } finally {
        setSearching(false);
      }
    }, 300);

    setDebounceTimer(timer);
  }

  async function handleRevoke(userId, role) {
    const key = `${userId}:${role}`;
    setRevoking(key);
    try {
      await revokeRole(userId, role);
      setResults((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, roles: u.roles.filter((r) => r !== role) }
            : u
        )
      );
      addToast({ variant: "info", message: `${ROLE_CONFIG[role]?.label ?? role} role revoked.` });
    } catch (err) {
      addToast({ variant: "error", message: err.message ?? "Failed to revoke role." });
    } finally {
      setRevoking(null);
    }
  }

  function handleGrantSuccess(userId, role) {
    setResults((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, roles: [...new Set([...(u.roles ?? []), role])] }
          : u
      )
    );
    setGrantTarget(null);
  }

  return (
    <>
      <div
        className={cn(
          "flex flex-col gap-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5",
          "",
          className
        )}
      >
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
            User role management
          </span>
          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            Search for a user to view or modify their roles.
          </p>
        </div>

        <div className="relative">
          <Input
            id="user-search"
            type="search"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search by name or username..."
            fullWidth
          />
          {searching && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              <Spinner size="xs" color="neutral" />
            </span>
          )}
        </div>

        {results.length > 0 && (
          <div className="flex flex-col divide-y divide-[var(--md-sys-color-outline-variant)]">
            {results.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                onGrant={setGrantTarget}
                onRevoke={handleRevoke}
                revoking={revoking}
              />
            ))}
          </div>
        )}

        {!searching && query.trim() && results.length === 0 && (
          <p className="text-center text-sm text-[var(--md-sys-color-on-surface-variant)] py-4">
            No users found for "{query}".
          </p>
        )}
      </div>

      {grantTarget && (
        <RoleGrantModal
          isOpen={!!grantTarget}
          user={grantTarget}
          grantableRoles={GRANTABLE_ROLES}
          onSuccess={handleGrantSuccess}
          onClose={() => setGrantTarget(null)}
        />
      )}
    </>
  );
}