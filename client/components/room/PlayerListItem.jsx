import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";

const HOST_ICON = <KyuIcon name="star" className="h-3.5 w-3.5" />;

const DISCONNECTED_ICON = <KyuIcon name="connectionLost" className="h-3.5 w-3.5" />;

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