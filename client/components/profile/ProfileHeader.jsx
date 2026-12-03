import Link from "next/link";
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
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date);
}

function ProfileHeaderSkeleton({ className }) {
  return (
    <section aria-label="Loading profile" aria-busy="true" className={cn("kyu-profile-header rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5", className)}>
      <span className="sr-only">Loading profile information</span>
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="kyu-profile-skeleton h-3 w-24 rounded-full" />
        <div className="mx-auto flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-surface-container-low)] p-1.5 sm:h-32 sm:w-32"><div className="kyu-profile-skeleton h-20 w-20 rounded-full sm:h-24 sm:w-24" /></div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="kyu-profile-skeleton h-6 w-20 rounded-full" />
          <div className="kyu-profile-skeleton h-6 w-20 rounded-full" />
        </div>
        <div className="flex w-full flex-col items-center gap-3">
          <div className="kyu-profile-skeleton h-7 w-2/3 max-w-64 rounded-lg" />
          <div className="kyu-profile-skeleton h-3.5 w-36 rounded-full" />
        </div>
        <div className="kyu-profile-skeleton h-11 w-36 rounded-full" />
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
    <section aria-labelledby="profile-heading" className={cn("kyu-profile-header kyu-profile-header-skeleton rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 sm:p-5", className)}>
      <div className="flex min-w-0 flex-col items-center gap-4 text-center">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Account profile</span>
        <div className="kyu-profile-avatar-frame relative mx-auto flex h-36 w-36 shrink-0 items-center justify-center sm:h-40 sm:w-40">
          <Avatar src={avatarUrl} email={user?.email} googlePhotoUrl={user?.googlePhotoUrl} userId={user?.id} name={displayName ?? "Unknown"} size="2xl" shape="circle" className="relative z-10 h-24 w-24 rounded-full ring-2 ring-[var(--md-sys-color-surface)] sm:h-28 sm:w-28" />
          <img
            src="https://freesvg.org/img/1461532338.png"
            alt=""
            aria-hidden="true"
            className="kyu-profile-astral-bloom pointer-events-none absolute inset-0 z-20 h-full w-full object-contain"
            loading="eager"
            decoding="async"
          />
        </div>
        <div aria-label="Account roles" className="flex w-full flex-wrap items-center justify-center gap-2">
          {visibleRoles.map((assignedRole) => {
            const roleConfig = ROLE_CONFIG[assignedRole] ?? { label: assignedRole, variant: "default" };
            return <Badge key={assignedRole} variant={roleConfig.variant} style="subtle" size="md">{roleConfig.label}</Badge>;
          })}
        </div>

        <div className="flex w-full min-w-0 flex-col items-center">
          <h1 id="profile-heading" className="break-words text-2xl font-bold leading-tight tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">{displayName ?? "Unknown"}</h1>
          <p className="mt-1 break-all text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">@{username ?? "unknown"}</p>
          {bio && <p className="mt-3 w-full max-w-2xl whitespace-pre-line break-words text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">{bio}</p>}
          {memberSinceLabel && (
            <p className="mt-3 inline-flex items-center justify-center gap-2 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <rect x="3" y="4.5" width="14" height="12" rx="2" /><path d="M6.5 2.5v4M13.5 2.5v4M3 8h14" />
              </svg>
              Member since {memberSinceLabel}
            </p>
          )}
        </div>

        <div className="flex w-full justify-center">
          <Link href="/profile/settings" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-white transition-[opacity,transform] duration-200 hover:opacity-90 active:scale-[.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 sm:w-auto">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="M11.5 3.5H4.75A1.75 1.75 0 0 0 3 5.25v10A1.75 1.75 0 0 0 4.75 17h10a1.75 1.75 0 0 0 1.75-1.75V8.5" /><path d="m9 11 7.75-7.75a1.06 1.06 0 0 1 1.5 1.5L10.5 12.5 8 13l1-2Z" />
            </svg>
            Edit profile
          </Link>
        </div>
      </div>
    </section>
  );
}
