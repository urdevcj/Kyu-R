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
        "relative isolate overflow-hidden rounded-[2rem] border border-fuchsia-200/70 bg-gradient-to-br from-pink-50 via-white to-violet-100/70 shadow-sm dark:border-fuchsia-900/50 dark:from-slate-950 dark:via-slate-900 dark:to-violet-950/50",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_15%_15%,rgba(236,72,153,0.15),transparent_34%),radial-gradient(circle_at_85%_20%,rgba(192,38,211,0.12),transparent_30%),linear-gradient(135deg,transparent_55%,rgba(124,58,237,0.08))] dark:opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-fuchsia-400/15 blur-3xl dark:bg-violet-500/10"
      />
      <div className="relative flex flex-col items-center px-5 py-9 text-center sm:px-8 sm:py-12">
        <div className="rounded-full bg-white p-1.5 shadow-lg shadow-fuchsia-950/10 ring-2 ring-fuchsia-500/30 dark:bg-slate-900 dark:shadow-black/20 dark:ring-violet-400/35">
          <Avatar
            src={avatarUrl}
            name={displayName ?? "Unknown"}
            size="2xl"
            className="ring-4 ring-pink-50 dark:ring-slate-800"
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
