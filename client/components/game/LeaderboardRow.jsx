import { cn } from "@/utils/cn";
import KyuIcon from "@/components/icons";
import { formatScore } from "@/utils/formatters";
import Avatar from "@/components/ui/Avatar";

const RANK_STYLES = {
  1: "text-warning font-bold",
  2: "text-neutral-500 dark:text-neutral-400 font-semibold",
  3: "text-neutral-400 dark:text-neutral-500 font-semibold",
};

const CROWN_ICON = <KyuIcon name="trophy" className="h-3.5 w-3.5" />;

export default function LeaderboardRow({
  player,
  rank,
  isCurrentUser = false,
  className,
}) {
  const {
    displayName,
    avatarUrl,
    googlePhotoUrl,
    score,
    isConnected = true,
  } = player;

  const rankStyle = RANK_STYLES[rank];

  return (
    <div
      role="group"
      aria-label={`Rank ${rank}: ${displayName ?? "Unknown"}, ${score} points`}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 transition-all duration-200",
        isCurrentUser && "border-[color-mix(in_srgb,var(--md-sys-color-primary)_24%,transparent)] bg-[color-mix(in_srgb,var(--md-sys-color-primary)_7%,var(--md-sys-color-surface))] dark:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_12%,var(--md-sys-color-surface))]",
        !isConnected && "opacity-50",
        className
      )}
    >
      {/* Rank */}
      <span
        className={cn(
          "w-5 shrink-0 text-center text-xs tabular-nums",
          rankStyle ?? "text-neutral-400 dark:text-neutral-500 font-medium"
        )}
        aria-hidden="true"
      >
        {rank === 1 ? (
          <span className="flex justify-center text-warning">
            {CROWN_ICON}
          </span>
        ) : (
          rank
        )}
      </span>

      {/* Avatar */}
      <Avatar
        src={avatarUrl}
        googlePhotoUrl={googlePhotoUrl}
        name={displayName ?? "Unknown"}
        size="xs"
      />

      {/* Name */}
      <span
        className={cn(
          "flex-1 truncate text-xs font-medium",
          isCurrentUser
            ? "text-[var(--md-sys-color-primary)]"
            : "text-neutral-700 dark:text-neutral-300",
          !isConnected && "line-through"
        )}
      >
        {displayName ?? "Unknown"}
        {isCurrentUser && (
          <span className="ml-1 text-brand/60 dark:text-brand/50">(You)</span>
        )}
      </span>

      {/* Score */}
      <span
        className={cn(
          "shrink-0 text-xs font-bold tabular-nums",
          isCurrentUser
            ? "text-brand dark:text-brand/90"
            : "text-neutral-900 dark:text-neutral-50"
        )}
        aria-hidden="true"
      >
        {formatScore(score)}
      </span>
    </div>
  );
}