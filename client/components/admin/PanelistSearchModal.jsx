import { useState } from "react";
import { searchUsers } from "@/services/user.service";
import { addPanelist } from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import { cn } from "@/utils/cn";
import Modal from "@/components/ui/Modal";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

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

function UserResult({ user, isAlreadyPanelist, onAdd, adding }) {
  const isAdding = adding === user.id;

  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-fuchsia-500/5 dark:hover:bg-fuchsia-400/5 dark:hover:bg-neutral-800">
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

      {isAlreadyPanelist ? (
        <span className="flex shrink-0 items-center gap-1 text-xs text-correct">
          <span>{CHECK_ICON}</span>
          Added
        </span>
      ) : (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => onAdd(user)}
          loading={isAdding}
          disabled={!!adding}
        >
          Add
        </Button>
      )}
    </div>
  );
}

export default function PanelistSearchModal({
  isOpen,
  existingPanelistIds,
  onAdd,
  onClose,
}) {
  const { addToast } = useToast();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [adding, setAdding] = useState(null);
  const [addedIds, setAddedIds] = useState([]);
  const [debounceTimer, setDebounceTimer] = useState(null);

  function handleQueryChange(e) {
    const value = e.target.value;
    setQuery(value);
    setSearchError(null);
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
        setSearchError("Search failed. Please try again.");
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
      await addPanelist(user.id);
      const panelist = {
        userId: user.id,
        username: user.username ?? null,
        displayName: user.displayName ?? null,
        avatarUrl: user.avatarUrl ?? null,
        addedAt: new Date().toISOString(),
      };
      setAddedIds((prev) => [...prev, user.id]);
      onAdd?.(panelist);
      addToast({
        variant: "success",
        message: `${user.displayName ?? "User"} added as a panelist.`,
      });
    } catch (err) {
      addToast({
        variant: "error",
        message: err.message ?? "Failed to add panelist. Please try again.",
      });
    } finally {
      setAdding(null);
    }
  }

  function handleClose() {
    clearTimeout(debounceTimer);
    setQuery("");
    setResults([]);
    setSearchError(null);
    setAdding(null);
    setAddedIds([]);
    onClose();
  }

  const eligibleResults = results.filter((user) => user.roles?.includes("Teacher"));
  const hasResults = eligibleResults.length > 0;
  const showEmpty = query.trim() && !searching && !hasResults && !searchError;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add panelist"
      description="Search for a user to add as a panelist for your Final Defense session."
      size="sm"
    >
      <div className="flex flex-col gap-4">
        {/* Search input */}
        <div className="relative flex items-center">
          <span className="pointer-events-none absolute left-3">
            {SEARCH_ICON}
          </span>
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

        {searchError && (
          <p className="text-xs text-error">{searchError}</p>
        )}

        {/* Results */}
        {hasResults && (
          <div className="flex flex-col">
            {eligibleResults.map((user) => (
              <UserResult
                key={user.id}
                user={user}
                isAlreadyPanelist={
                  existingPanelistIds.includes(user.id) ||
                  addedIds.includes(user.id)
                }
                onAdd={handleAdd}
                adding={adding}
              />
            ))}
          </div>
        )}

        {showEmpty && (
          <p className="py-2 text-center text-sm text-neutral-400 dark:text-neutral-500">
            No Teacher accounts found for "{query}". Only users with the Teacher role can be added as panelists.
          </p>
        )}

        {/* Footer */}
        <div className="flex justify-end border-t border-neutral-100 pt-3 dark:border-neutral-800">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleClose}
          >
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}