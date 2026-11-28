import { cn } from "@/utils/cn";
import { formatRelativeTime } from "@/utils/formatters";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";

const ROLE_CONFIG = {
  Developer: { label: "Developer", variant: "error" },
  Researcher: { label: "Researcher", variant: "brand" },
  Teacher: { label: "Teacher", variant: "success" },
  Student: { label: "Student", variant: "default" },
};

export default function ProfileHeader({
  user,
  highestRole,
  isCurrentUser = false,
  className,
}) {
  const {
    displayName,
    username,
    avatarUrl,
    bio,
    joinedAt,
    createdAt,
  } = user ?? {};
  const memberSince = joinedAt ?? createdAt;

  const roleConfig = ROLE_CONFIG[highestRole] ?? ROLE_CONFIG.Student;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <Avatar
          src={avatarUrl}
          name={displayName ?? "Unknown"}
          size="xl"
        />

        {/* Identity */}
        <div className="flex flex-1 flex-col gap-2 min-w-0 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-50 sm:text-2xl truncate">
              {displayName ?? "Unknown"}
            </h1>

            <Badge
              variant={roleConfig.variant}
              style="subtle"
              size="sm"
            >
              {roleConfig.label}
            </Badge>

            {isCurrentUser && (
              <Badge variant="default" style="subtle" size="sm">
                You
              </Badge>
            )}
          </div>

          <span className="text-sm text-neutral-500 dark:text-neutral-400">
            @{username ?? "unknown"}
          </span>

          {memberSince && (
            <span className="text-xs text-neutral-400 dark:text-neutral-500">
              Joined {formatRelativeTime(memberSince)}
            </span>
          )}
        </div>
      </div>

      {/* Bio */}
      {bio && (
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300 max-w-prose">
          {bio}
        </p>
      )}
    </div>
  );
}