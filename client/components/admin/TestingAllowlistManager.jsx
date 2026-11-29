import { useState } from "react";
import { searchUsers } from "@/services/user.service";
import {
  addToTestingAllowlist,
  removeFromTestingAllowlist,
} from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import Modal from "@/components/ui/Modal";

const ALLOWLIST_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    className="h-10 w-10"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"
    />
  </svg>
);

const ADD_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
  </svg>
);

const SEARCH_ICON = (
  <svg
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 w-4 text-neutral-400 dark:text-neutral-500"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9z"
      clipRule="evenodd"
    />
  </svg>
);

const CHECK_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z"
      clipRule="evenodd"
    />
  </svg>
);

function AllowlistRow({ entry, onRemove, removing, canManage }) {
  const isRemoving = removing === entry.userId;

  return (
    <div className="flex items-center gap-3 py-3.5">
      <Avatar
        src={entry.avatarUrl}
        name={entry.displayName ?? "Unknown"}
        size="sm"
      />

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">
            {entry.displayName ?? "Unknown"}
          </span>
          <Badge variant="success" style="subtle" size="sm">
            Allowlisted
          </Badge>
        </div>
        <span className="truncate text-xs text-neutral-400 dark:text-neutral-500">
          Added {formatRelativeTime(entry.addedAt)}
        </span>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onRemove(entry.userId, entry.displayName)}
        loading={isRemoving}
        disabled={!canManage || !!removing}
        className="shrink-0 text-error hover:bg-error/10 hover:text-error dark:hover:bg-error/10"
      >
        Remove
      </Button>
    </div>
  );
}

function AddAllowlistModal({ isOpen, existingIds, onAdd, onClose }) {
  const { addToast } = useToast();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(null);
  const [addedIds, setAddedIds] = useState([]);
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
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    setDebounceTimer(timer);
  }

  async function handleAdd(user) {
    if (adding) return;
    setAdding(user.id);

    try {
      await addToTestingAllowlist(user.id);
      const entry = {
        userId: user.id,
        username: user.username ?? null,
        displayName: user.displayName ?? null,
        avatarUrl: user.avatarUrl ?? null,
        addedAt: new Date().toISOString(),
      };
      setAddedIds((prev) => [...prev, user.id]);
      onAdd?.(entry);
      addToast({
        variant: "success",
        message: `${user.displayName ?? "User"} added to the testing allowlist.`,
      });
    } catch (err) {
      addToast({
        variant: "error",
        message: err.message ?? "Failed to add user. Please try again.",
      });
    } finally {
      setAdding(null);
    }
  }

  function handleClose() {
    clearTimeout(debounceTimer);
    setQuery("");
    setResults([]);
    setAdding(null);
    setAddedIds([]);
    onClose();
  }

  const hasResults = results.length > 0;
  const showEmpty = query.trim() && !searching && !hasResults;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add to testing allowlist"
      description="Search for a user to allow platform access during Final Defense mode."
      size="sm"
    >
      <div className="flex flex-col gap-4">
        <div className="relative flex items-center">
          <span className="pointer-events-none absolute left-3">{SEARCH_ICON}</span>
          <input
            type="search"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search by name or username..."
            autoFocus
            autoComplete="off"
            spellCheck={false}
            className={cn(
              "h-10 w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-4 text-sm shadow-sm",
              "text-neutral-900 placeholder:text-neutral-400",
              "transition-colors focus:border-fuchsia-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20",
              "dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50",
              "dark:placeholder:text-neutral-500 dark:focus:border-fuchsia-400",
              "[&::-webkit-search-cancel-button]:hidden"
            )}
          />
          {searching && (
            <span className="absolute right-3">
              <Spinner size="xs" color="neutral" />
            </span>
          )}
        </div>

        {hasResults && (
          <div className="flex flex-col">
            {results.map((user) => {
              const isAdded =
                existingIds.includes(user.id) || addedIds.includes(user.id);

              return (
                <div
                  key={user.id}
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-fuchsia-500/5 dark:hover:bg-fuchsia-400/5 dark:hover:bg-neutral-800"
                >
                  <Avatar
                    src={user.avatarUrl}
                    name={user.displayName ?? "Unknown"}
                    size="sm"
                  />

                  <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                    <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">
                      {user.displayName ?? "Unknown"}
                    </span>
                    <span className="truncate text-xs text-neutral-400 dark:text-neutral-500">
                      @{user.username ?? "unknown"}
                    </span>
                  </div>

                  {isAdded ? (
                    <span className="flex shrink-0 items-center gap-1 text-xs text-correct">
                      {CHECK_ICON} Added
                    </span>
                  ) : (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => handleAdd(user)}
                      loading={adding === user.id}
                      disabled={!!adding}
                    >
                      Add
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {showEmpty && (
          <p className="py-2 text-center text-sm text-neutral-400 dark:text-neutral-500">
            No users found for "{query}".
          </p>
        )}

        <div className="flex justify-end border-t border-neutral-100 pt-3 dark:border-neutral-800">
          <Button type="button" variant="secondary" size="sm" onClick={handleClose}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default function TestingAllowlistManager({
  entries,
  loading = false,
  onEntryAdded,
  onEntryRemoved,
  className,
  canManage = true,
}) {
  const { addToast } = useToast();
  const { openModal, closeModal } = useModal();
  const [removing, setRemoving] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  function handleRemoveRequest(userId, displayName) {
    openModal("confirm", {
      title: "Remove from allowlist",
      description: `Remove ${displayName ?? "this user"} from the testing allowlist? They will lose access during Final Defense mode.`,
      confirmLabel: "Remove",
      confirmVariant: "destructive",
      onConfirm: async () => {
        setRemoving(userId);
        try {
          await removeFromTestingAllowlist(userId);
          closeModal();
          onEntryRemoved?.(userId);
          addToast({ variant: "info", message: `${displayName ?? "User"} removed from allowlist.` });
        } catch (err) {
          closeModal();
          addToast({ variant: "error", message: err.message ?? "Failed to remove user." });
        } finally {
          setRemoving(null);
        }
      },
    });
  }

  return (
    <>
      <div
        className={cn(
          "flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 shadow-[0_3px_12px_rgb(20_20_40/0.04)]",
          "dark:border-neutral-800",
          className
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
              Testing allowlist
            </span>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {canManage ? "Allowlisted users can access the platform during Final Defense mode." : "Only Developer accounts can manage the testing allowlist."}
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={ADD_ICON}
            onClick={() => setAddModalOpen(true)}
            disabled={!canManage}
          >
            Add user
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner size="sm" color="neutral" label="Loading allowlist..." />
          </div>
        ) : !entries || entries.length === 0 ? (
          <EmptyState
            icon={ALLOWLIST_ICON}
            title="No users allowlisted"
            description="Add users who should have access during Final Defense mode."
            size="sm"
          />
        ) : (
          <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
            {entries.map((entry) => (
              <AllowlistRow
                key={entry.userId}
                entry={entry}
                onRemove={handleRemoveRequest}
                removing={removing}
                canManage={canManage}
              />
            ))}
          </div>
        )}
      </div>

      <AddAllowlistModal
        isOpen={addModalOpen}
        existingIds={entries?.map((e) => e.userId) ?? []}
        onAdd={onEntryAdded}
        onClose={() => setAddModalOpen(false)}
      />
    </>
  );
}