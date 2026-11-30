import { useState } from "react";
import { removePanelist } from "@/services/admin.service";
import { useToast } from "@/hooks/useToast";
import { useModal } from "@/hooks/useModal";
import { formatRelativeTime } from "@/utils/formatters";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import PanelistSearchModal from "@/components/admin/PanelistSearchModal";

const PANELIST_ICON = (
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
      d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0z"
    />
  </svg>
);

const ADD_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM2.615 16.428a1.224 1.224 0 0 1-.569-1.175 6.002 6.002 0 0 1 11.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 0 1 8 18a9.953 9.953 0 0 1-5.385-1.572zM16.25 5.75a.75.75 0 0 0-1.5 0v2h-2a.75.75 0 0 0 0 1.5h2v2a.75.75 0 0 0 1.5 0v-2h2a.75.75 0 0 0 0-1.5h-2v-2z" />
  </svg>
);

function PanelistRow({ panelist, onRemove, removing, canManage }) {
  const isRemoving = removing === panelist.userId;

  return (
    <div className="flex flex-wrap items-center gap-3 py-3.5">
      <Avatar
        src={panelist.avatarUrl}
        gravatarUrl={panelist.gravatarUrl}
        googlePhotoUrl={panelist.googlePhotoUrl}
        name={panelist.displayName ?? "Unknown"}
        size="sm"
      />

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="truncate text-sm font-medium text-[var(--md-sys-color-on-surface)]">
            {panelist.displayName ?? "Unknown"}
          </span>
          <Badge variant="brand" style="subtle" size="sm">
            Panelist
          </Badge>
        </div>
        <span className="truncate text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Added {formatRelativeTime(panelist.addedAt)}
        </span>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="md"
        onClick={() => onRemove(panelist.userId, panelist.displayName)}
        loading={isRemoving}
        disabled={!canManage || !!removing}
        className="ml-auto shrink-0 text-error hover:bg-error/10 hover:text-error dark:hover:bg-error/10"
      >
        Remove
      </Button>
    </div>
  );
}

export default function PanelistManager({
  panelists,
  loading = false,
  onPanelistAdded,
  onPanelistRemoved,
  className,
  canManage = true,
}) {
  const { addToast } = useToast();
  const { openModal, closeModal } = useModal();
  const [removing, setRemoving] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);

  function handleRemoveRequest(userId, displayName) {
    openModal("confirm", {
      title: "Remove panelist",
      description: `Remove ${displayName ?? "this panelist"}? They will lose panelist access to the platform during Final Defense mode.`,
      confirmLabel: "Remove",
      confirmVariant: "destructive",
      onConfirm: async () => {
        setRemoving(userId);
        try {
          await removePanelist(userId);
          closeModal();
          onPanelistRemoved?.(userId);
          addToast({
            variant: "info",
            message: `${displayName ?? "Panelist"} removed.`,
          });
        } catch (err) {
          closeModal();
          addToast({
            variant: "error",
            message: err.message ?? "Failed to remove panelist.",
          });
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
          "flex flex-col gap-4 rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5",
          "",
          className
        )}
      >
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">
              Panelists
            </span>
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {canManage ? "Panelists retain access during Final Defense mode." : "Only Developer accounts can manage panelists."}
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="md"
            className="w-full sm:w-fit"
            leftIcon={ADD_ICON}
            onClick={() => setSearchOpen(true)}
            disabled={!canManage}
          >
            Add panelist
          </Button>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Spinner size="sm" color="neutral" label="Loading panelists..." />
          </div>
        ) : !panelists || panelists.length === 0 ? (
          <EmptyState
            icon={PANELIST_ICON}
            title="No panelists added"
            description="Add panelists so they can access the platform during Final Defense mode."
            size="sm"
          />
        ) : (
          <div className="flex flex-col divide-y divide-[var(--md-sys-color-outline-variant)]">
            {panelists.map((panelist) => (
              <PanelistRow
                key={panelist.userId}
                panelist={panelist}
                onRemove={handleRemoveRequest}
                removing={removing}
                canManage={canManage}
              />
            ))}
          </div>
        )}
      </div>

      <PanelistSearchModal
        isOpen={searchOpen}
        existingPanelistIds={panelists?.map((p) => p.userId) ?? []}
        onAdd={onPanelistAdded}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}