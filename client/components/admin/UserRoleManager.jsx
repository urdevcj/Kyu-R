import { useEffect, useRef, useState } from "react";
import KyuIcon from "@/components/icons";
import { searchUsers, grantRole, revokeRole, deleteUserAccount, deleteUserGameHistory, getUserGameHistory, deleteCompletedGameSession } from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import { Roles } from "@/utils/roles";
import { cn } from "@/utils/cn";
import Input from "@/components/ui/Input";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import RoleGrantModal from "@/components/admin/RoleGrantModal";
import QuizHistoryList from "@/components/profile/QuizHistoryList";
import Modal from "@/components/ui/Modal";
import { useUiStore, useAuthStore } from "@/store";

const ROLE_CONFIG = {
  [Roles.DEVELOPER]: { label: "Developer", variant: "error" },
  [Roles.RESEARCHER]: { label: "Researcher", variant: "brand" },
  [Roles.TEACHER]: { label: "Teacher", variant: "success" },
  [Roles.STUDENT]: { label: "Student", variant: "default" },
  Panelist: { label: "Panelist", variant: "default" },
};

const GRANTABLE_ROLES = [Roles.RESEARCHER, Roles.TEACHER, Roles.DEVELOPER];

function UserRow({ user, onGrant, onRevoke, revoking, onDelete, deleting, onHistoryActions, canManageHistory }) {
  const roleSet = new Set(user.roles ?? []);
  const inheritedRoles = new Set();
  if (roleSet.has(Roles.DEVELOPER)) {
    inheritedRoles.add(Roles.RESEARCHER);
    inheritedRoles.add(Roles.STUDENT);
  } else if (roleSet.has(Roles.RESEARCHER)) {
    inheritedRoles.add(Roles.STUDENT);
  }
  const directlyAssignedCoreRoleCount = [Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT]
    .filter((role) => roleSet.has(role) && !inheritedRoles.has(role)).length;
  const hasInvalidRoleCombination = roleSet.has(Roles.DEVELOPER) && roleSet.has(Roles.TEACHER);
  const displayRoles = [...new Set([...roleSet, ...inheritedRoles])];

  return (
    <article className="relative min-w-0 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-3 transition-[border-color,background-color,box-shadow] hover:border-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-surface-container-low)] hover:shadow-sm sm:p-4">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar
          src={user.avatarUrl}
          googlePhotoUrl={user.googlePhotoUrl}
          name={user.displayName ?? "Unknown"}
          size="md"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
            {user.displayName ?? "Unknown"}
          </span>
          <span className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
            @{user.username ?? "unknown"}
          </span>
        </div>
      </div>

      <div className="mt-3 flex min-w-0 flex-col gap-3 border-t border-[var(--md-sys-color-outline-variant)] pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="text-[0.625rem] font-bold uppercase tracking-[0.12em] text-[var(--md-sys-color-on-surface-variant)]">Roles</span>
          {displayRoles.map((role) => {
            const config = ROLE_CONFIG[role];
            if (!config) return null;

            const isInherited = inheritedRoles.has(role);
            const isRevocable =
              [Roles.RESEARCHER, Roles.TEACHER].includes(role) &&
              !isInherited &&
              directlyAssignedCoreRoleCount > 1 &&
              !(role === Roles.TEACHER && roleSet.has("Panelist"));

            return (
              <span key={role} className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-1.5">
                <Badge variant={config.variant} style="subtle" size="sm">
                  {config.label}
                </Badge>
                <span className="px-1 text-[.55rem] font-bold uppercase tracking-wide text-[var(--md-sys-color-on-surface-variant)]">
                  {isInherited ? "Inherited" : "Assigned"}
                </span>

                {isRevocable && (
                  <button
                    type="button"
                    onClick={() => onRevoke(user.id, role)}
                    disabled={revoking === `${user.id}:${role}`}
                    aria-label={`Revoke ${config.label} from ${user.displayName ?? "user"}`}
                    className={cn(
                      "flex size-7 items-center justify-center rounded-full text-[var(--md-sys-color-on-surface-variant)] transition-colors",
                      "hover:bg-[var(--md-sys-color-error)]/10 hover:text-[var(--md-sys-color-error)]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-error)]",
                      revoking === `${user.id}:${role}` && "cursor-not-allowed opacity-40"
                    )}
                  >
                    {revoking === `${user.id}:${role}` ? (
                      <Spinner size="xs" color="neutral" />
                    ) : (
                      <KyuIcon name="close" className="size-4" />
                    )}
                  </button>
                )}
              </span>
            );
          })}
        </div>
        {hasInvalidRoleCombination && (
          <p role="alert" className="rounded-xl border border-[var(--md-sys-color-error)]/30 bg-[var(--md-sys-color-error)]/[0.06] px-3 py-2 text-xs text-[var(--md-sys-color-error)]">
            Developer and Teacher cannot be combined. Review the assigned roles and remove the conflicting role explicitly.
          </p>
        )}

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
          {canManageHistory && (
            <Button type="button" variant="secondary" size="md" onClick={() => onHistoryActions(user)} leftIcon={<KyuIcon name="clock" className="size-4" />} className="w-full sm:w-auto">
              History
            </Button>
          )}
          <Button type="button" variant="primary" size="md" onClick={() => onGrant(user)} leftIcon={<KyuIcon name="add" className="size-4" />} className="w-full sm:w-auto">
            Add role
          </Button>
          {!user.roles?.includes(Roles.DEVELOPER) && (
            <Button
              type="button"
              variant="destructive-ghost"
              size="md"
              onClick={() => onDelete(user)}
              disabled={Boolean(deleting)}
              leftIcon={<KyuIcon name="trash" className="size-4" />}
              className="w-full sm:w-auto"
            >
              Delete account
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function UserRoleManager({ className, canManageHistory: canManageHistoryProp }) {
  const { addToast } = useToast();
  const highestRole = useAuthStore((state) => state.highestRole);
  const canManageHistory = canManageHistoryProp ?? highestRole === Roles.DEVELOPER;
  const openModal = useUiStore((state) => state.openModal);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [revoking, setRevoking] = useState(null);
  const [grantTarget, setGrantTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [historyTarget, setHistoryTarget] = useState(null);
  const [historyActionsTarget, setHistoryActionsTarget] = useState(null);
  const [historySessions, setHistorySessions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const searchTimerRef = useRef(null);
  const searchRequestRef = useRef(0);

  useEffect(() => () => {
    clearTimeout(searchTimerRef.current);
    searchRequestRef.current += 1;
  }, []);

  function handleQueryChange(e) {
    const value = e.target.value;
    setQuery(value);
    clearTimeout(searchTimerRef.current);
    const requestId = ++searchRequestRef.current;

    if (!value.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }

    searchTimerRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const users = await searchUsers(value.trim());
        if (requestId === searchRequestRef.current) setResults(users);
      } catch {
        if (requestId === searchRequestRef.current) {
          addToast({ variant: "error", message: "Search failed. Please try again." });
          setResults([]);
        }
      } finally {
        if (requestId === searchRequestRef.current) setSearching(false);
      }
    }, 300);
  }

  function handleRevoke(userId, role) {
    const target = results.find((user) => user.id === userId);
    if (!target) return;
    const label = ROLE_CONFIG[role]?.label ?? role;
    openModal("confirm", {
      title: `Remove ${label} role?`,
      description: `Remove ${label} access from ${target.displayName ?? target.username ?? "this account"}? An account must keep at least one assigned role.${role === Roles.TEACHER ? " Panelist access must be removed first." : ""}`,
      confirmLabel: "Remove role",
      confirmVariant: "destructive",
      onConfirm: async () => {
        const key = `${userId}:${role}`;
        setRevoking(key);
        try {
          await revokeRole(userId, role);
          setResults((prev) =>
            prev.map((u) =>
              u.id === userId
                ? { ...u, roles: (() => {
                    const nextRoles = (u.roles ?? []).filter((currentRole) => currentRole !== role);
                    if (role === Roles.TEACHER && (nextRoles.includes(Roles.RESEARCHER) || nextRoles.includes(Roles.DEVELOPER))) {
                      nextRoles.push(Roles.STUDENT);
                    }
                    if (role === Roles.RESEARCHER && !nextRoles.includes(Roles.DEVELOPER)) {
                      return nextRoles.filter((currentRole) => currentRole !== Roles.STUDENT);
                    }
                    return nextRoles;
                  })() }
                : u
            )
          );
          useUiStore.getState().closeModal();
          addToast({ variant: "info", message: `${label} role revoked.` });
        } catch (err) {
          addToast({ variant: "error", message: err.message ?? "Failed to revoke role." });
        } finally {
          setRevoking(null);
        }
      },
    });
  }

  function handleDeleteHistory(user) {
    if (!canManageHistory) return;
    openModal("confirm", {
      title: "Delete player's game history?",
      description: `This permanently removes every quiz-history entry belonging to ${user.displayName ?? user.username ?? "this player"}. Other players' records and completed game sessions will remain unchanged.`,
      confirmLabel: "Delete history",
      confirmVariant: "destructive",
      onConfirm: async () => {
        try {
          const result = await deleteUserGameHistory(user.id);
          useUiStore.getState().closeModal();
          addToast({ variant: "success", message: `Deleted ${result?.deletedCount ?? "all"} history entries for ${user.displayName ?? user.username ?? "this player"}.` });
        } catch (error) {
          addToast({ variant: "error", message: error.message ?? "Could not delete this player's game history." });
        }
      },
    });
  }

  async function handleViewHistory(user) {
    if (!canManageHistory || !user?.id) return;
    setHistoryTarget(user);
    setHistorySessions([]);
    setHistoryLoading(true);
    try {
      setHistorySessions(await getUserGameHistory(user.id));
    } catch (error) {
      addToast({ variant: "error", message: error.message ?? "Could not load this player's game history." });
      setHistoryTarget(null);
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleDeleteSession(session) {
    if (!canManageHistory || !session?.id || !historyTarget?.id) return false;
    try {
      await deleteCompletedGameSession(session.id);
      setHistorySessions(await getUserGameHistory(historyTarget.id));
      addToast({ variant: "success", message: "Game session and all participant records deleted." });
      return true;
    } catch (error) {
      addToast({ variant: "error", message: error.message ?? "Could not delete this game session." });
      return false;
    }
  }

  async function handleDeleteAccount() {
    if (!deleteTarget || deleteConfirmation !== "DELETE" || deleting) return;
    setDeleting(true);
    try {
      await deleteUserAccount(deleteTarget.id);
      setResults((current) => current.filter((user) => user.id !== deleteTarget.id));
      addToast({ variant: "success", message: `Account ${deleteTarget.displayName ?? deleteTarget.username ?? deleteTarget.id} was deleted.` });
      setDeleteTarget(null);
      setDeleteConfirmation("");
    } catch (error) {
      addToast({ variant: "error", message: error.message ?? "Account deletion failed. Please retry." });
    } finally {
      setDeleting(false);
    }
  }

  function handleGrantSuccess(userId, role, replacedRole = null) {
    setResults((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextRoles = new Set((u.roles ?? []).filter((currentRole) => currentRole !== replacedRole));
        if (role === Roles.TEACHER) nextRoles.delete(Roles.STUDENT);
        if (role === Roles.STUDENT) nextRoles.delete(Roles.TEACHER);
        if (role === Roles.DEVELOPER) {
          nextRoles.add(Roles.RESEARCHER);
          nextRoles.add(Roles.STUDENT);
        } else if (role === Roles.RESEARCHER && !nextRoles.has(Roles.TEACHER)) {
          nextRoles.add(Roles.STUDENT);
        }
        nextRoles.add(role);
        return { ...u, roles: [...nextRoles] };
      })
    );
    setGrantTarget(null);
  }

  return (
    <>
      <section
        aria-labelledby="user-role-manager-title"
        className={cn(
          "flex min-w-0 flex-col gap-5 rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 shadow-[var(--md-sys-elevation-level1)] sm:p-5",
          className
        )}
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]" aria-hidden="true">
            <KyuIcon name="users" className="size-5" />
          </span>
          <div className="min-w-0">
            <h3 id="user-role-manager-title" className="font-display text-base font-bold tracking-tight text-[var(--md-sys-color-on-surface)]">
              Find an account
            </h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              Search by name or username to review account roles and available management actions.
            </p>
          </div>
        </div>

        <Input
          id="user-search"
          type="search"
          label="Search accounts"
          hint="Enter a name or username."
          value={query}
          onChange={handleQueryChange}
          placeholder="Search by name or username"
          leftIcon={<KyuIcon name="search" className="size-4" />}
          rightIcon={searching ? <Spinner size="xs" color="neutral" /> : undefined}
          fullWidth
        />

        {query.trim() && !searching && (
          <p role="status" className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
            {results.length} {results.length === 1 ? "account found" : "accounts found"}
          </p>
        )}

        {results.length > 0 && (
          <div role="list" aria-label="User search results" className="flex min-w-0 flex-col gap-2.5">
            {results.map((user) => (
              <div role="listitem" key={user.id}>
                <UserRow
                  user={user}
                  onGrant={setGrantTarget}
                  onRevoke={handleRevoke}
                  revoking={revoking}
                  onDelete={(user) => { setDeleteTarget(user); setDeleteConfirmation(""); }}
                  deleting={deleting}
                  onHistoryActions={setHistoryActionsTarget}
                  canManageHistory={canManageHistory}
                />
              </div>
            ))}
          </div>
        )}

        {!searching && query.trim() && results.length === 0 && (
          <div role="status" className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] px-4 py-8 text-center">
            <KyuIcon name="search" className="size-6 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">No matching accounts</p>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Check the name or username and try another search.</p>
          </div>
        )}
      </section>

      <Modal isOpen={Boolean(historyActionsTarget)} onClose={() => setHistoryActionsTarget(null)} title="Player history actions" description={historyActionsTarget ? "Choose an action for " + (historyActionsTarget.displayName ?? historyActionsTarget.username ?? "this player") + "." : ""} size="sm">
        <div className="flex flex-col gap-2">
          <Button type="button" variant="secondary" onClick={() => { const user = historyActionsTarget; setHistoryActionsTarget(null); void handleViewHistory(user); }}>View game history</Button>
          <Button type="button" variant="destructive-ghost" onClick={() => { const user = historyActionsTarget; setHistoryActionsTarget(null); handleDeleteHistory(user); }}>Delete all game history</Button>
          <Button type="button" variant="ghost" onClick={() => setHistoryActionsTarget(null)}>Cancel</Button>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(historyTarget)}
        onClose={() => { if (!historyLoading) setHistoryTarget(null); }}
        title={historyTarget ? `${historyTarget.displayName ?? historyTarget.username ?? "Player"} · Game history` : "Game history"}
        description="Select Manage session on an entry to view its actions. Deleting a session removes its records for every participant."
        size="lg"
        dismissable={!historyLoading}
      >
        <QuizHistoryList
          sessions={historySessions}
          loading={historyLoading}
          targetUserId={historyTarget?.id}
          canManageHistory={canManageHistory}
          onDeleteSession={handleDeleteSession}
        />
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => { if (!deleting) { setDeleteTarget(null); setDeleteConfirmation(""); } }}
        title="Delete user account"
        description="Review the connected profile before permanently deleting this account."
        size="md"
        dismissable={!deleting}
      >
        {deleteTarget && (
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-3">
              <Avatar src={deleteTarget.avatarUrl} googlePhotoUrl={deleteTarget.googlePhotoUrl} name={deleteTarget.displayName ?? "Unknown"} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{deleteTarget.displayName ?? "Unknown user"}</p>
                <p className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">@{deleteTarget.username ?? "unknown"}</p>
                <div className="mt-1 flex flex-wrap gap-1">{(deleteTarget.roles ?? [Roles.STUDENT]).map((role) => <Badge key={role} size="sm" style="subtle" variant={ROLE_CONFIG[role]?.variant ?? "default"}>{role}</Badge>)}</div>
              </div>
            </div>
            <div className="rounded-xl bg-[var(--md-sys-color-surface-container-low)] p-3">
              <p className="mb-1 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">Connected Firebase User ID</p>
              <p className="break-all font-mono text-xs text-[var(--md-sys-color-on-surface)]">{deleteTarget.id}</p>
            </div>
            <div className="rounded-xl border border-[var(--md-sys-color-error)]/30 bg-[var(--md-sys-color-error)]/[0.06] p-3 text-sm text-[var(--md-sys-color-on-surface)]">
              <p className="font-semibold text-[var(--md-sys-color-error)]">This action cannot be undone.</p>
              <p className="mt-1 text-[var(--md-sys-color-on-surface-variant)]">The profile will be anonymized to preserve historical game records, its roles and associated personal data will be removed, Firebase sign-in will be disabled and the Authentication account will be deleted. Active sessions will be signed out. Accounts that still own quizzes must have ownership transferred or their quizzes deleted first.</p>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="delete-account-confirmation" className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">Type DELETE to confirm</label>
              <Input id="delete-account-confirmation" value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} placeholder="DELETE" autoComplete="off" fullWidth disabled={deleting} />
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="ghost" onClick={() => { setDeleteTarget(null); setDeleteConfirmation(""); }} disabled={deleting}>Cancel</Button>
              <Button type="button" variant="destructive" onClick={handleDeleteAccount} disabled={deleteConfirmation !== "DELETE" || deleting} loading={deleting}>Delete account permanently</Button>
            </div>
          </div>
        )}
      </Modal>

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