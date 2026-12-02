import { useEffect, useRef, useState } from "react";
import { searchUsers } from "@/services/user.service";
import { grantRole, revokeRole, deleteUserAccount, deleteUserGameHistory, getUserGameHistory, deleteCompletedGameSession } from "@/services/admin.service";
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
};

const GRANTABLE_ROLES = [Roles.RESEARCHER, Roles.TEACHER, Roles.DEVELOPER];

function UserRow({ user, onGrant, onRevoke, revoking, onDelete, deleting, onDeleteHistory, onViewHistory, canManageHistory }) {
  const [historyMenuOpen, setHistoryMenuOpen] = useState(false);
  const historyPressTimer = useRef(null);
  const clearHistoryPress = () => {
    if (historyPressTimer.current) {
      window.clearTimeout(historyPressTimer.current);
      historyPressTimer.current = null;
    }
  };

  useEffect(() => () => clearHistoryPress(), []);

  return (
    <div
      className="relative flex flex-wrap items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-[var(--md-sys-color-surface-container)]"
      onPointerDown={() => {
        if (!canManageHistory) return;
        clearHistoryPress();
        historyPressTimer.current = window.setTimeout(() => setHistoryMenuOpen(true), 600);
      }}
      onPointerUp={clearHistoryPress}
      onPointerLeave={clearHistoryPress}
      onPointerCancel={clearHistoryPress}
      onContextMenu={(event) => {
        if (!canManageHistory) return;
        event.preventDefault();
        clearHistoryPress();
        setHistoryMenuOpen(true);
      }}
    >
      {historyMenuOpen && (
        <>
          <button type="button" aria-label="Close user actions" className="fixed inset-0 z-[60] cursor-default" onClick={() => setHistoryMenuOpen(false)} />
          <div role="menu" className="absolute left-3 top-full z-[61] mt-1 w-60 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-1.5 shadow-xl">
            <button type="button" role="menuitem" onClick={() => { setHistoryMenuOpen(false); onViewHistory(user); }} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container-high)]">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M2.5 10s2.7-5 7.5-5 7.5 5 7.5 5-2.7 5-7.5 5-7.5-5-7.5-5Z" /><circle cx="10" cy="10" r="2" /></svg>
              View game history
            </button>
            <button type="button" role="menuitem" onClick={() => { setHistoryMenuOpen(false); onDeleteHistory(user); }} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-[var(--md-sys-color-error)] transition-colors hover:bg-[var(--md-sys-color-error-container)]/50">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3.5 5.5h13M8 5.5V3.75h4V5.5m-6.5 0 .7 10.1a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4l.7-10.1M8.25 8.5v5.5m3.5-5.5v5.5" /></svg>
              Delete all game history
            </button>
          </div>
        </>
      )}
      <Avatar
        src={user.avatarUrl}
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
        {!user.roles?.includes(Roles.DEVELOPER) && (
          <Button
            type="button"
            variant="destructive-ghost"
            size="md"
            onClick={() => onDelete(user)}
            disabled={Boolean(deleting)}
            leftIcon={<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-4 w-4" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M3.5 5.5h13m-11.5 0 .7 11h8.6l.7-11M8 5.5V3.7h4v1.8m-3 3v5m2-5v5" /></svg>}
          >
            Delete account
          </Button>
        )}
      </div>
    </div>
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
            Search for a user to view or modify their roles.{canManageHistory ? " Long-press a user to manage their game history." : ""}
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
                onDelete={(user) => { setDeleteTarget(user); setDeleteConfirmation(""); }}
                deleting={deleting}
                onDeleteHistory={handleDeleteHistory}
                onViewHistory={handleViewHistory}
                canManageHistory={canManageHistory}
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

      <Modal
        isOpen={Boolean(historyTarget)}
        onClose={() => { if (!historyLoading) setHistoryTarget(null); }}
        title={historyTarget ? `${historyTarget.displayName ?? historyTarget.username ?? "Player"} · Game history` : "Game history"}
        description="Long-press an individual session to delete it. Deleting a session removes its records for every participant."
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