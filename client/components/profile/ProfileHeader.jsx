import Link from "next/link";
import { ROUTES } from "@/utils/constants";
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

export default function ProfileHeader({ user, highestRole, isCurrentUser = false, className }) {
  const { displayName, username, avatarUrl, bio, joinedAt, createdAt } = user ?? {};
  const memberSince = joinedAt ?? createdAt;
  const roleConfig = ROLE_CONFIG[highestRole] ?? ROLE_CONFIG.Student;

  return (
    <section className={cn("relative isolate overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-sm", className)}>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-36 bg-gradient-to-br from-[var(--color-brand)]/15 via-[var(--color-brand-light)] to-transparent" />
      <div aria-hidden="true" className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[var(--color-brand)]/10 blur-3xl" />
      <div className="relative flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between lg:p-8">
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end">
          <div className="relative w-fit shrink-0 rounded-full p-1.5 ring-1 ring-[var(--color-brand)]/20 bg-[var(--color-bg)]/70 shadow-lg backdrop-blur">
            <Avatar src={avatarUrl} name={displayName ?? "Unknown"} size="xl" />
            <span className="absolute bottom-2 right-2 h-3.5 w-3.5 rounded-full border-[3px] border-[var(--color-bg)] bg-emerald-500" />
          </div>
          <div className="min-w-0 pb-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge variant={roleConfig.variant} style="subtle" size="sm">{roleConfig.label}</Badge>
              {isCurrentUser && <Badge variant="default" style="subtle" size="sm">Your account</Badge>}
            </div>
            <h1 className="truncate font-display text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">{displayName ?? "Unknown"}</h1>
            <p className="mt-1 text-sm font-medium text-[var(--color-text-muted)]">@{username ?? "unknown"}</p>
            {memberSince && <p className="mt-2 text-xs text-[var(--color-text-subtle)]">Member since {formatRelativeTime(memberSince)}</p>}
          </div>
        </div>
        {isCurrentUser && <Link href={ROUTES.PROFILE_SETTINGS} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-4 text-sm font-semibold text-[var(--color-text)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[var(--color-brand)]/40 hover:text-[var(--color-brand)] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)]"><EditIcon />Edit profile</Link>}
      </div>
      {bio && <div className="relative border-t border-[var(--color-border)]/70 px-5 py-4 sm:px-8"><p className="max-w-3xl text-sm leading-7 text-[var(--color-text-muted)]">{bio}</p></div>}
    </section>
  );
}

function EditIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m15 5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>;
}
