import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";

const HOST_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.83-4.401z"
      clipRule="evenodd"
    />
  </svg>
);

const DISCONNECTED_ICON = (
  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
    <path
      fillRule="evenodd"
      d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l14.5 14.5a.75.75 0 1 0 1.06-1.06l-1.745-1.745a10.029 10.029 0 0 0 3.3-4.38 1.651 1.651 0 0 0 0-1.185A10.004 10.004 0 0 0 9.999 3a9.956 9.956 0 0 0-4.744 1.194L3.28 2.22zM7.752 6.69l1.092 1.092a2.5 2.5 0 0 1 3.374 3.373l1.091 1.092a4 4 0 0 0-5.557-5.557z"
      clipRule="evenodd"
    />
    <path d="M10.748 13.93a2.5 2.5 0 0 1-3.678-3.678l-.748-.748a4 4 0 0 0 5.557 5.557l-.748-.748a2.5 2.5 0 0 1-.383-.383z" />
    <path d="M15.044 10.68a9.98 9.98 0 0 1-1.44 2.3l-5.584-5.584a9.98 9.98 0 0 1 2.3-1.44l4.724 4.724z" />
  </svg>
);

export default function PlayerListItem({
  player,
  isHost,
  isCurrentUser,
  className,
}) {
  const {
    displayName,
    username,
    avatarUrl,
    gravatarUrl,
    googlePhotoUrl,
    isConnected = true,
    isReady,
  } = player;

  const isDisconnected = !isConnected;

  return (
    <li
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-2xl border border-transparent px-3 py-3 transition-[background-color,border-color,opacity,transform] duration-300 ease-out motion-safe:hover:translate-x-0.5",
        isCurrentUser && "border-[var(--color-brand)]/25 bg-[var(--color-brand-light)]",
        !isCurrentUser && "hover:bg-[var(--md-sys-color-surface-container-high)]",
        isDisconnected && "opacity-50",
        className
      )}
    >
      <div className="relative shrink-0">
        <Avatar
          src={avatarUrl}
          gravatarUrl={gravatarUrl}
          googlePhotoUrl={googlePhotoUrl}
          name={displayName ?? "Unknown"}
          size="sm"
        />

        {/* Online/offline indicator dot */}
        <span
          aria-hidden="true"
          className={cn(
            "absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--color-bg)]",
            isConnected ? "bg-correct" : "bg-neutral-300 dark:bg-neutral-600"
          )}
        />
      </div>

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={cn(
              "truncate text-sm font-medium",
              isCurrentUser
                ? "text-[var(--color-brand)]"
                : "text-[var(--color-text)]",
              isDisconnected && "line-through"
            )}
          >
            {displayName ?? "Unknown"}
          </span>

          {isCurrentUser && (
            <span className="shrink-0 text-xs text-brand/70 dark:text-brand/60">
              (You)
            </span>
          )}
        </div>

        <span className="truncate text-xs text-[var(--color-text-muted)]">
          @{username ?? "unknown"}
        </span>
      </div>

      {/* Right side indicators */}
      <div className="flex shrink-0 items-center gap-1.5">
        {isDisconnected && (
          <span
            title="Player disconnected"
            className="text-[var(--color-text-muted)]"
          >
            {DISCONNECTED_ICON}
            <span className="sr-only">Disconnected</span>
          </span>
        )}

        {isHost && (
          <span
            title="Room host"
            className="text-warning"
          >
            {HOST_ICON}
            <span className="sr-only">Host</span>
          </span>
        )}

        {isReady != null && (
          <Badge
            variant={isReady ? "success" : "default"}
            style="subtle"
            size="sm"
          >
            {isReady ? "Ready" : "Waiting"}
          </Badge>
        )}
      </div>
    </li>
  );
}