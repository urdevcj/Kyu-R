import { useState } from "react";
import KyuIcon from "@/components/icons";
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

const PANELIST_ICON = <KyuIcon name="users" className="h-10 w-10" />;

const ADD_ICON = <KyuIcon name="userAdd" className="h-4 w-4" />;

function PanelistRow({ panelist, onRemove, removing, canManage }) {
  const isRemoving = removing === panelist.userId;

  return (
    <div className="flex flex-wrap items-center gap-3 py-3.5">
      <Avatar
        src={panelist.avatarUrl}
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