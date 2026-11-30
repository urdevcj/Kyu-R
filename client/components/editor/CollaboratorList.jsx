import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import Badge from "@/components/ui/Badge";

const INVITE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM2.615 16.428a1.224 1.224 0 0 1-.569-1.175 6.002 6.002 0 0 1 11.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 0 1 8 18a9.953 9.953 0 0 1-5.385-1.572zM16.25 5.75a.75.75 0 0 0-1.5 0v2h-2a.75.75 0 0 0 0 1.5h2v2a.75.75 0 0 0 1.5 0v-2h2a.75.75 0 0 0 0-1.5h-2v-2z" />
  </svg>
);

const REMOVE_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
    <path d="M11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM2.615 16.428a1.224 1.224 0 0 1-.569-1.175 6.002 6.002 0 0 1 11.908 0c.058.467-.172.92-.57 1.174A9.953 9.953 0 0 1 8 18a9.953 9.953 0 0 1-5.385-1.572zM13.5 10.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm-1.5 3.5a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75z" />
  </svg>
);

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
        gravatarUrl={collaborator.gravatarUrl}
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