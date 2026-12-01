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

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function ProfileHeaderSkeleton({ className }) {
  return (
    <section
      aria-label="Loading profile"
      aria-busy="true"
      className={cn(
        "relative isolate overflow-hidden rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]",
        className
      )}
    >
      <span className="sr-only">Loading profile information</span>
      <div className="flex flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex shrink-0 items-center">
            <div className="rounded-[1.65rem] bg-[var(--md-sys-color-surface)] p-1.5 ring-1 ring-[var(--md-sys-color-outline-variant)]">
              <div className="kyu-profile-skeleton h-20 w-20 rounded-[1.2rem] sm:h-24 sm:w-24" />
            </div>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2">
                <div className="kyu-profile-skeleton h-3 w-16 rounded-full" />
                <div className="kyu-profile-skeleton h-6 w-20 rounded-full" />
              </div>
              <div className="kyu-profile-skeleton h-9 w-2/3 max-w-72 rounded-lg" />
              <div className="kyu-profile-skeleton h-4 w-32 rounded-full" />
            </div>
            <div className="space-y-2">
              <div className="kyu-profile-skeleton h-3.5 w-full max-w-xl rounded-full" />
              <div className="kyu-profile-skeleton h-3.5 w-3/4 max-w-md rounded-full" />
            </div>
            <div className="kyu-profile-skeleton h-3.5 w-40 rounded-full" />
          </div>
          <div className="flex w-full shrink-0 sm:w-auto sm:self-start">
            <div className="kyu-profile-skeleton h-11 w-full rounded-full sm:w-36" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ProfileHeader({ user, role, highestRole, className, loading = false }) {
  if (loading) return <ProfileHeaderSkeleton className={className} />;

  const {
    displayName,
    username,
    avatarUrl,
    bio,
    joinedAt,
    createdAt,
  } = user ?? {};
  const memberSince = joinedAt ?? createdAt;
  const memberSinceLabel = memberSince ? formatMemberSince(memberSince) : null;
  const resolvedRole = highestRole ?? role;
  const roleConfig = ROLE_CONFIG[resolvedRole] ?? ROLE_CONFIG.Student;

  return (
    <section
      aria-labelledby="profile-heading"
      className={cn(
        "relative isolate overflow-hidden rounded-3xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)]",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-br from-[var(--md-sys-color-primary)]/12 via-[var(--md-sys-color-primary-container)]/20 to-transparent sm:h-40"
      />

      <div className="flex flex-col gap-5 p-4 sm:p-6 lg:p-8">
        <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex shrink-0 items-center">
            <div className="rounded-[1.65rem] bg-[var(--md-sys-color-surface)] p-1.5 shadow-sm ring-1 ring-[var(--md-sys-color-outline-variant)]">
              <Avatar
                src={avatarUrl}
                email={user?.email}
                gravatarUrl={user?.gravatarUrl}
                googlePhotoUrl={user?.googlePhotoUrl}
                userId={user?.id}
                name={displayName ?? "Unknown"}
                size="2xl"
                shape="rounded"
                className="h-20 w-20 rounded-[1.2rem] sm:h-24 sm:w-24"
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-[var(--md-sys-color-primary)]">
                  Profile
                </span>
                <Badge variant={roleConfig.variant} style="subtle" size="md">
                  {roleConfig.label}
                </Badge>
              </div>

              <h1
                id="profile-heading"
                className="max-w-full break-words font-display text-[clamp(1.65rem,4vw,2.5rem)] font-bold leading-tight tracking-tight text-[var(--md-sys-color-on-surface)]"
              >
                {displayName ?? "Unknown"}
              </h1>

              <p className="mt-1 break-all text-sm font-medium text-[var(--md-sys-color-on-surface-variant)]">
                @{username ?? "unknown"}
              </p>
            </div>

            {bio && (
              <p className="max-w-2xl whitespace-pre-line break-words text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)] sm:text-[0.9375rem]">
                {bio}
              </p>
            )}

            {memberSinceLabel && (
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                >
                  <rect x="3" y="4.5" width="14" height="12" rx="2" />
                  <path d="M6.5 2.5v4M13.5 2.5v4M3 8h14" />
                </svg>
                <span>Member since {memberSinceLabel}</span>
              </div>
            )}
          </div>

          <div className="flex w-full shrink-0 sm:w-auto sm:self-start">
            <Link
              href="/profile/settings"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)] transition-colors duration-200 hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] sm:w-auto"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path d="M11.5 3.5H4.75A1.75 1.75 0 0 0 3 5.25v10A1.75 1.75 0 0 0 4.75 17h10a1.75 1.75 0 0 0 1.75-1.75V8.5" />
                <path d="m9 11 7.75-7.75a1.06 1.06 0 0 1 1.5 1.5L10.5 12.5 8 13l1-2Z" />
              </svg>
              Edit profile
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
