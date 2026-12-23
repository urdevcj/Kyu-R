import { useState } from "react";
import KyuIcon from "@/components/icons";
import { searchUsers } from "@/services/user.service";
import { addPanelist } from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";

const SEARCH_ICON = <KyuIcon name="search" className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" />;

const CHECK_ICON = <KyuIcon name="check" className="h-4 w-4 shrink-0" />;

function UserResult({ user, isAlreadyPanelist, onAdd, adding }) {
  const isAdding = adding === user.id;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-[var(--md-sys-color-surface-container)]">
      <Avatar
        src={user.avatarUrl}
        googlePhotoUrl={user.googlePhotoUrl}
        name={user.displayName ?? "Unknown"}
        size="sm"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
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
          size="md"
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
        <div className="relative flex min-w-0 items-center">
          <Input
            id="panelist-user-search"
            type="search"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search by name or username..."
            aria-label="Search users by name or username"
            autoComplete="off"
            spellCheck={false}
            leftIcon={SEARCH_ICON}
            fullWidth
          />
          {searching && (
            <span className="absolute right-3">
              <Spinner size="xs" color="neutral" />
            </span>
          )}
        </div>

        {searchError && (
          <p className="rounded-lg bg-error/5 px-3 py-2 text-xs text-error">{searchError}</p>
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
          <p className="rounded-xl bg-[var(--md-sys-color-surface-container-low)] px-4 py-5 text-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
            No Teacher accounts found for "{query}". Only users with the Teacher role can be added as panelists.
          </p>
        )}

        {/* Footer */}
        <div className="flex border-t border-[var(--md-sys-color-outline-variant)] pt-3 dark:border-neutral-800">
          <Button
            type="button"
            variant="secondary"
            size="md"
            className="w-full sm:w-fit sm:ml-auto"
            onClick={handleClose}
          >
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}