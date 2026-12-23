import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";

const INVITE_ICON = <KyuIcon name="userAdd" className="h-4 w-4" />;

const REMOVE_ICON = <KyuIcon name="userRemove" className="h-4 w-4" />;

const ROLE_CONFIG = {
  owner: { label: "Owner", variant: "default" },
  editor: { label: "Editor", variant: "brand" },
};

function CollaboratorRow({ collaborator, isOwner, onRemove, removing }) {
  const roleConfig =
    ROLE_CONFIG[collaborator.role] ?? ROLE_CONFIG.editor;
  const isCollaboratorOwner = collaborator.role === "owner";

  return (
    <div className="flex items-center gap-3">
      <Avatar
        src={collaborator.avatarUrl}
        googlePhotoUrl={collaborator.googlePhotoUrl}
        name={collaborator.displayName ?? "Unknown"}
        size="sm"
      />

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <span className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-50">
          {collaborator.displayName ?? "Unknown"}
        </span>
        <span className="truncate text-xs text-neutral-400 dark:text-neutral-500">
          @{collaborator.username ?? "unknown"}
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Badge
          variant={roleConfig.variant}
          style="subtle"
          size="sm"
        >
          {roleConfig.label}
        </Badge>

        {/* Only the quiz owner can remove collaborators, and cannot remove themselves. */}
        {isOwner && !isCollaboratorOwner && (
          <button
            type="button"
            onClick={() => onRemove(collaborator.userId)}
            disabled={!!removing}
            aria-label={`Remove ${collaborator.displayName ?? "collaborator"}`}
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
              "text-neutral-400 hover:bg-error/10 hover:text-error",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
              "dark:text-neutral-500 dark:hover:bg-error/10 dark:hover:text-error",
              removing === collaborator.userId && "opacity-50 cursor-not-allowed"
            )}
          >
            {removing === collaborator.userId ? (
              <Spinner size="xs" color="neutral" />
            ) : (
              REMOVE_ICON
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default function CollaboratorList({
  collaborators,
  currentUserId,
  loading = false,
  removing = null,
  onInvite,
  onRemove,
  className,
}) {
  const isEmpty = !collaborators || collaborators.length === 0;
  const currentUser = collaborators?.find((c) => c.userId === currentUserId);
  const isOwner = currentUser?.role === "owner";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4",
        "dark:border-neutral-800 dark:bg-neutral-900",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">
            Collaborators
          </span>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Editors can add and modify questions.
          </p>
        </div>

        {isOwner && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={INVITE_ICON}
            onClick={onInvite}
          >
            Invite
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-6">
          <Spinner size="sm" color="neutral" label="Loading collaborators..." />
        </div>
      ) : isEmpty ? (
        <p className="text-xs text-neutral-400 dark:text-neutral-500 py-2">
          No collaborators yet.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {collaborators.map((collaborator) => (
            <CollaboratorRow
              key={collaborator.userId}
              collaborator={collaborator}
              isOwner={isOwner}
              onRemove={onRemove}
              removing={removing}
            />
          ))}
        </div>
      )}
    </div>
  );
}