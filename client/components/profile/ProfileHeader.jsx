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
        "relative isolate overflow-hidden rounded-[2rem] border border-blue-200/70 bg-gradient-to-br from-blue-50 via-white to-sky-100/80 shadow-sm dark:border-blue-900/60 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950/70",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_15%_15%,rgba(59,130,246,0.16),transparent_34%),radial-gradient(circle_at_85%_20%,rgba(14,165,233,0.13),transparent_30%),linear-gradient(135deg,transparent_55%,rgba(37,99,235,0.08))] dark:opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-blue-400/15 blur-3xl dark:bg-blue-500/10"
      />
      <div className="relative flex flex-col items-center px-5 py-9 text-center sm:px-8 sm:py-12">
        <div className="rounded-full bg-white p-1.5 shadow-lg shadow-blue-950/10 ring-2 ring-blue-500/35 dark:bg-slate-900 dark:shadow-black/20 dark:ring-blue-400/35">
          <Avatar
            src={avatarUrl}
            name={displayName ?? "Unknown"}
            size="2xl"
            className="ring-4 ring-blue-50 dark:ring-slate-800"
          />
        </div>

        <div className="mt-5 flex max-w-full flex-wrap items-center justify-center gap-2.5">
          <h1 className="font-display text-[clamp(1.75rem,4vw,2.75rem)] font-extrabold tracking-tight text-slate-950 dark:text-white">
            {displayName ?? "Unknown"}
          </h1>
          <Badge variant={roleConfig.variant} style="subtle" size="md">
            {roleConfig.label}
          </Badge>
        </div>

        <p className="mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          @{username ?? "unknown"}
        </p>

        {memberSince && (
          <p className="mt-2 text-xs font-medium tracking-wide text-slate-400 dark:text-slate-500">
            Member since {formatRelativeTime(memberSince)}
          </p>
        )}

        {bio && (
          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300 sm:text-base">
            {bio}
          </p>
        )}
      </div>
    </section>
  );
}
