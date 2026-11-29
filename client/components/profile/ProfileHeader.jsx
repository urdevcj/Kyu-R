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
  role,
  highestRole,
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
  const resolvedRole = highestRole ?? role;
  const roleConfig = ROLE_CONFIG[resolvedRole] ?? ROLE_CONFIG.Student;

  return (
    <section
      className={cn(
        "relative isolate overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]",
        className
      )}
    >
      <div className="relative flex flex-col items-center px-5 py-8 text-center sm:px-8 sm:py-10">
        <div className="rounded-full bg-[var(--color-surface-container)] p-1.5 ring-2 ring-[var(--color-brand)]/20">
          <Avatar
            src={avatarUrl}
            name={displayName ?? "Unknown"}
            size="2xl"
            className="ring-4 ring-[var(--color-surface)]"
          />
        </div>

        <div className="mt-5 flex max-w-full flex-wrap items-center justify-center gap-2.5">
          <h1 className="font-display text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold tracking-tight text-[var(--color-text)]">
            {displayName ?? "Unknown"}
          </h1>
          <Badge variant={roleConfig.variant} style="subtle" size="md">
            {roleConfig.label}
          </Badge>
        </div>

        <p className="mt-1.5 text-sm font-medium text-[var(--color-text-muted)]">
          @{username ?? "unknown"}
        </p>

        {memberSince && (
          <p className="mt-2 text-xs font-medium tracking-wide text-[var(--color-text-muted)]">
            Member since {formatRelativeTime(memberSince)}
          </p>
        )}

        {bio && (
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--color-text-muted)] sm:text-base">
            {bio}
          </p>
        )}
      </div>
    </section>
  );
}
