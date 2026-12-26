import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { getActiveRoomCount } from "../../services/admin.service";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { ADMIN_ROUTE_ACCESS, hasMinimumRole } from "../../utils/adminAccess";
import { KyuIcon } from "../../components/icons";

const ADMIN_SHORTCUTS = [
  { label: "Announcements", description: "Publish updates for students and teachers.", href: ROUTES.ADMIN_ANNOUNCEMENTS, icon: "megaphone", group: "People" },
  { label: "Users", description: "Manage roles, panelists, and testing access.", href: ROUTES.ADMIN_USERS, icon: "users", group: "People" },
  { label: "Reports", description: "Review community-submitted reports.", href: ROUTES.ADMIN_REPORTS, icon: "flag", group: "People" },
  { label: "Subjects", description: "Maintain quiz subject categories.", href: ROUTES.ADMIN_SUBJECTS, icon: "book", group: "Catalog" },
  { label: "Languages", description: "Manage supported quiz languages.", href: ROUTES.ADMIN_LANGUAGES, icon: "globe", group: "Catalog" },
  { label: "Platform settings", description: "Configure room limits and access controls.", href: ROUTES.ADMIN_SETTINGS, icon: "settings", group: "Platform" },
  { label: "Research", description: "Explore aggregated participant performance.", href: ROUTES.ADMIN_RESEARCH, icon: "chart", group: "Research" },
  { label: "Researchers", description: "Manage public researcher profiles.", href: ROUTES.ADMIN_RESEARCHERS, icon: "researcher", group: "Research" },
];

const ADMIN_GROUPS = [
  { id: "people", title: "People", description: "Accounts and community activity." },
  { id: "catalog", title: "Catalog", description: "The learning content structure." },
  { id: "platform", title: "Platform", description: "System-wide configuration." },
  { id: "research", title: "Research", description: "Research tools and profiles." },
];

function MetricCard({ label, value, detail, icon, tone = "violet", status }) {
  const toneClasses = {
    violet: "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]",
    teal: "bg-[var(--kyu-teal-soft)] text-[var(--kyu-teal)]",
    gold: "bg-[var(--color-warning-bg)] text-[var(--kyu-gold-ink)]",
    neutral: "bg-[var(--color-bg-muted)] text-[var(--kyu-muted)]",
  };

  return (
    <article className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 shadow-[0_2px_0_rgba(35,25,55,0.035)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold text-[var(--kyu-muted)] sm:text-sm">{label}</p>
        <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${toneClasses[tone] || toneClasses.violet}`} aria-hidden="true">
          <KyuIcon name={icon} className="size-[1.1rem]" />
        </span>
      </div>
      <p className="mt-3 break-words text-2xl font-extrabold leading-tight tracking-tight text-[var(--kyu-ink)] sm:text-[1.75rem]">{value}</p>
      <div className="mt-2 flex min-h-5 items-center gap-2">
        {status && <span className={`size-2 shrink-0 rounded-full ${status === "active" ? "bg-[var(--kyu-teal)]" : "bg-[var(--kyu-muted)]"}`} aria-hidden="true" />}
        <p className="text-xs leading-5 text-[var(--kyu-muted)]">{detail}</p>
      </div>
    </article>
  );
}

export default function AdminOverviewPage() {
  const [activeRoomCount, setActiveRoomCount] = useState(null);
  const [activeRoomCountError, setActiveRoomCountError] = useState(false);
  const [isRefreshingRooms, setIsRefreshingRooms] = useState(false);
  const isMountedRef = useRef(true);
  const { platformSettings, roomCaps, finalDefenseEnabled, loadErrors, fetchSettings } = useAdminSettings();
  const { highestRole, profile } = useAuthStore();
  const canViewPlatformSettings = highestRole === "Developer";

  const refreshActiveRoomCount = useCallback(async () => {
    setIsRefreshingRooms(true);
    try {
      const count = await getActiveRoomCount();
      if (!isMountedRef.current) return;
      setActiveRoomCount(count);
      setActiveRoomCountError(false);
    } catch {
      if (isMountedRef.current) setActiveRoomCountError(true);
    } finally {
      if (isMountedRef.current) setIsRefreshingRooms(false);
    }
  }, []);

  useEffect(() => {
    if (canViewPlatformSettings && !platformSettings) fetchSettings();
  }, [canViewPlatformSettings, platformSettings, fetchSettings]);

  useEffect(() => {
    isMountedRef.current = true;
    refreshActiveRoomCount();
    const interval = setInterval(refreshActiveRoomCount, 30_000);
    return () => {
      isMountedRef.current = false;
      clearInterval(interval);
    };
  }, [refreshActiveRoomCount]);

  const visibleShortcuts = ADMIN_SHORTCUTS.filter((item) => {
    const access = ADMIN_ROUTE_ACCESS.find((entry) => entry.href === item.href);
    return access && hasMinimumRole(highestRole, access.minRole);
  });

  const summaries = [
    { label: "Your role", value: highestRole ?? "—", detail: "Current access level", icon: "shield", tone: "violet" },
    { label: "Active rooms", value: activeRoomCount == null ? "—" : String(activeRoomCount), detail: activeRoomCountError ? "Live count unavailable" : "Waiting or in progress", icon: "network", tone: "teal" },
    ...(canViewPlatformSettings ? [
      { label: "Final Defense", value: finalDefenseEnabled ? "Enabled" : "Disabled", detail: "Platform feature status", icon: "verified", tone: "gold", status: finalDefenseEnabled ? "active" : "inactive" },
      { label: "Student room cap", value: roomCaps?.studentCap != null ? String(roomCaps.studentCap) : "—", detail: "Maximum active rooms", icon: "users", tone: "neutral" },
      { label: "Teacher room cap", value: roomCaps?.teacherCap != null ? String(roomCaps.teacherCap) : "—", detail: "Maximum active rooms", icon: "user", tone: "neutral" },
    ] : []),
  ];

  const groupedShortcuts = ADMIN_GROUPS.map((group) => ({
    ...group,
    items: visibleShortcuts.filter((item) => item.group.toLowerCase() === group.id),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="admin-page kyu-admin-overview-v2 space-y-7 sm:space-y-8">
      <header className="relative overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--kyu-purple)_20%,var(--kyu-border))] bg-[linear-gradient(112deg,var(--kyu-purple-soft),var(--kyu-card)_68%,var(--kyu-teal-soft))] p-5 shadow-[0_3px_0_rgba(94,53,177,0.06)] sm:rounded-3xl sm:p-7 lg:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--kyu-purple)]/15 bg-[var(--kyu-card)]/80 px-3 py-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[var(--kyu-purple)]">
              <KyuIcon name="grid" className="size-3.5" />
              Administration
            </div>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--kyu-ink)] sm:text-3xl lg:text-4xl">
              {profile?.displayName ? `Welcome back, ${profile.displayName}.` : "Admin overview"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--kyu-muted)] sm:text-[0.95rem]">
              Your workspace for managing Kyu-R and keeping the learning experience running smoothly.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]/90 px-3.5 py-2.5 shadow-sm">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" aria-hidden="true">
              <KyuIcon name="shield" className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.625rem] font-bold uppercase tracking-wider text-[var(--kyu-muted)]">Signed in as</span>
              <span className="block text-sm font-extrabold text-[var(--kyu-ink)]">{highestRole ?? "Role unavailable"}</span>
            </span>
          </div>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 size-52 rounded-full border-[1.5rem] border-[var(--kyu-purple)]/5 sm:-right-4 sm:size-64" />
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-16 right-28 size-32 rounded-full bg-[var(--kyu-teal)]/5" />
      </header>

      <section aria-labelledby="admin-snapshot-heading" className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.13em] text-[var(--kyu-purple)]">At a glance</p>
            <h2 id="admin-snapshot-heading" className="mt-1 text-lg font-extrabold tracking-tight text-[var(--kyu-ink)]">Platform snapshot</h2>
          </div>
          <button
            type="button"
            onClick={refreshActiveRoomCount}
            disabled={isRefreshingRooms}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] px-3 text-xs font-bold text-[var(--kyu-muted)] transition-colors hover:border-[var(--kyu-purple)]/35 hover:text-[var(--kyu-purple)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
          >
            <KyuIcon name="refresh" className={`size-4 ${isRefreshingRooms ? "animate-spin" : ""}`} />
            Refresh rooms
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {summaries.map((item) => <MetricCard key={item.label} {...item} />)}
        </div>

        {canViewPlatformSettings && !platformSettings && (
          loadErrors.platformSettings ? (
            <div role="alert" className="flex flex-col gap-3 rounded-xl border border-[var(--kyu-error)]/35 bg-[var(--kyu-coral-soft)] px-4 py-3 text-sm text-[var(--kyu-ink)] sm:flex-row sm:items-center sm:justify-between">
              <p>{loadErrors.platformSettings}</p>
              <button type="button" onClick={fetchSettings} className="min-h-10 shrink-0 rounded-xl border border-current/25 px-4 text-xs font-bold transition-colors hover:bg-[var(--kyu-card)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current">
                Retry settings
              </button>
            </div>
          ) : (
            <p role="status" className="flex items-center gap-2 px-1 text-xs text-[var(--kyu-muted)]">
              <KyuIcon name="loading" className="size-4 animate-spin" />
              Loading platform configuration…
            </p>
          )
        )}
        {activeRoomCountError && (
          <p role="status" className="text-xs text-[var(--kyu-muted)]">The live room count could not be refreshed. Try again in a moment.</p>
        )}
      </section>

      <section aria-labelledby="admin-tools-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.13em] text-[var(--kyu-purple)]">Workspace</p>
            <h2 id="admin-tools-heading" className="mt-1 text-lg font-extrabold tracking-tight text-[var(--kyu-ink)]">Manage Kyu-R</h2>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">Choose an area to manage.</p>
          </div>
          <span className="rounded-full bg-[var(--kyu-purple-soft)] px-3 py-1.5 text-xs font-extrabold text-[var(--kyu-purple)]">
            {visibleShortcuts.length} {visibleShortcuts.length === 1 ? "tool" : "tools"}
          </span>
        </div>

        <div className="space-y-6">
          {groupedShortcuts.map((group) => (
            <section key={group.id} aria-labelledby={`admin-group-${group.id}`} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 id={`admin-group-${group.id}`} className="text-sm font-extrabold text-[var(--kyu-ink)]">{group.title}</h3>
                <p className="text-xs text-[var(--kyu-muted)]">{group.description}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 2xl:grid-cols-3">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex min-h-[6.25rem] min-w-0 items-center gap-3 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-3.5 shadow-[0_2px_0_rgba(35,25,55,0.035)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--kyu-purple)]/40 hover:shadow-[0_4px_0_rgba(94,53,177,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none sm:p-4"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)] transition-colors group-hover:bg-[var(--kyu-purple)] group-hover:text-white" aria-hidden="true">
                      <KyuIcon name={item.icon} className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-[var(--kyu-ink)]">{item.label}</span>
                      <span className="mt-1 block text-xs leading-5 text-[var(--kyu-muted)]">{item.description}</span>
                    </span>
                    <KyuIcon name="chevronRight" className="size-4 shrink-0 text-[var(--kyu-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--kyu-purple)] motion-reduce:transform-none" />
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}

AdminOverviewPage.layout = "admin";
