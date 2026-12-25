import Link from "next/link";
import KyuIcon from "@/components/icons";
import { cn } from "@/utils/cn";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";

const ROLE_CONFIG = {
  Developer: { label: "Developer", variant: "error" },
  Researcher: { label: "Researcher", variant: "brand" },
  Teacher: { label: "Teacher", variant: "success" },
  Student: { label: "Student", variant: "default" },
};

function formatMemberSince(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
}

function ProfileHeaderSkeleton({ className }) {
  return (
    <section aria-label="Loading profile" aria-busy="true" className={cn("kyu-profile-header flex flex-col items-center gap-5 sm:flex-row sm:items-center", className)}>
      <span className="sr-only">Loading profile information</span>
      <div className="kyu-profile-skeleton h-24 w-24 shrink-0 rounded-full sm:h-28 sm:w-28" />
      <div className="flex w-full flex-col items-center gap-3 sm:items-start">
        <div className="kyu-profile-skeleton h-5 w-28 rounded-full" />
        <div className="kyu-profile-skeleton h-8 w-56 max-w-full rounded-lg" />
        <div className="kyu-profile-skeleton h-4 w-40 rounded-full" />
        <div className="kyu-profile-skeleton h-10 w-32 rounded-xl" />
      </div>
    </section>
  );
}

export default function ProfileHeader({ user, role, roles = [], highestRole, className, loading = false }) {
  if (loading) return <ProfileHeaderSkeleton className={className} />;
  const { displayName, username, avatarUrl, bio, joinedAt, createdAt } = user ?? {};
  const memberSinceLabel = (joinedAt ?? createdAt) ? formatMemberSince(joinedAt ?? createdAt) : null;
  const resolvedRole = highestRole ?? role;
  const assignedRoles = [...new Set((Array.isArray(roles) ? roles : []).filter((value) => typeof value === "string" && value.trim()))];
  const roleOrder = Object.keys(ROLE_CONFIG);
  const visibleRoles = (assignedRoles.length ? assignedRoles : [resolvedRole ?? "Student"])
    .sort((a, b) => {
      const aIndex = roleOrder.indexOf(a);
      const bIndex = roleOrder.indexOf(b);
      return (aIndex < 0 ? roleOrder.length : aIndex) - (bIndex < 0 ? roleOrder.length : bIndex);
    });

  return (
    <section aria-labelledby="profile-heading" className={cn("kyu-profile-header flex min-w-0 flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6", className)}>
      <Avatar
        src={avatarUrl}
        email={user?.email}
        googlePhotoUrl={user?.googlePhotoUrl}
        userId={user?.id}
        name={displayName ?? "Unknown"}
        size="2xl"
        shape="circle"
        className="h-24 w-24 shrink-0 rounded-full sm:h-28 sm:w-28"
      />

      <div className="flex min-w-0 flex-1 flex-col items-center text-center sm:items-start sm:text-left">
        <div className="mb-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <ul aria-label="Account roles" className="flex list-none flex-wrap items-center gap-2 p-0">
            {visibleRoles.map((assignedRole) => {
              const roleConfig = ROLE_CONFIG[assignedRole] ?? { label: assignedRole, variant: "default" };
              return <li key={assignedRole}><Badge variant={roleConfig.variant} style="subtle" size="md">{roleConfig.label}</Badge></li>;
            })}
          </ul>
          {memberSinceLabel && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--kyu-muted)]">
              <KyuIcon name="calendar" className="size-3.5" />
              Joined {memberSinceLabel}
            </span>
          )}
        </div>
        <h1 id="profile-heading" className="max-w-full break-words text-2xl font-extrabold leading-tight tracking-tight text-[var(--kyu-ink)] sm:text-3xl">
          {displayName ?? "Unknown"}
        </h1>
        <p className="mt-1 break-all text-sm font-medium text-[var(--kyu-muted)]">@{username ?? "unknown"}</p>
        {bio && <p className="mt-3 max-w-2xl whitespace-pre-line break-words text-sm leading-6 text-[var(--kyu-muted)]">{bio}</p>}
      </div>

      <Link
        href="/profile/settings"
        className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--kyu-purple)] px-5 text-sm font-bold text-white transition-colors hover:bg-[var(--kyu-purple-hover)] hover:text-white active:bg-[var(--kyu-purple-pressed)] active:text-white focus-visible:bg-[var(--kyu-purple-hover)] focus-visible:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] sm:w-auto"
      >
        <KyuIcon name="settings" className="size-4" />
        Edit account
      </Link>
    </section>
  );
}
