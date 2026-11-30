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

export default function ProfileHeader({ user, role, highestRole, className }) {
  const { displayName, username, avatarUrl, bio, joinedAt, createdAt } = user ?? {};
  const memberSince = joinedAt ?? createdAt;
  const resolvedRole = highestRole ?? role;
  const roleConfig = ROLE_CONFIG[resolvedRole] ?? ROLE_CONFIG.Student;

  return (
    <section
      className={cn(
        "rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]",
        className
      )}
    >
      <div className="flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-6">
        <Avatar
          src={avatarUrl}
          email={user?.email}
          gravatarUrl={user?.gravatarUrl}
          googlePhotoUrl={user?.googlePhotoUrl}
          userId={user?.id}
          name={displayName ?? "Unknown"}
          size="xl"
          shape="rounded"
          className="rounded-[var(--md-sys-shape-corner-large)]"
        />

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h1 className="min-w-0 break-words font-display text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
              {displayName ?? "Unknown"}
            </h1>
            <Badge variant={roleConfig.variant} style="subtle" size="md">
              {roleConfig.label}
            </Badge>
          </div>

          <p className="mt-1 text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">
            @{username ?? "unknown"}
          </p>

          {bio && (
            <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              {bio}
            </p>
          )}

          {memberSince && (
            <p className="mt-3 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              Member since {formatRelativeTime(memberSince)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
