import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { getActiveRoomCount } from "../../services/admin.service";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { ADMIN_ROUTE_ACCESS, hasMinimumRole } from "../../utils/adminAccess";
import { KyuIcon } from "../../components/icons";

const ADMIN_SHORTCUTS = [
  { label: "Announcements", description: "Publish updates for students and teachers.", href: ROUTES.ADMIN_ANNOUNCEMENTS, icon: "megaphone" },
  { label: "Users", description: "Manage roles, panelists, and testing access.", href: ROUTES.ADMIN_USERS, icon: "users" },
  { label: "Subjects", description: "Maintain quiz subject categories.", href: ROUTES.ADMIN_SUBJECTS, icon: "book" },
  { label: "Languages", description: "Manage supported quiz languages.", href: ROUTES.ADMIN_LANGUAGES, icon: "globe" },
  { label: "Platform settings", description: "Configure room caps and access controls.", href: ROUTES.ADMIN_SETTINGS, icon: "settings" },
  { label: "Reports", description: "Review community-submitted reports.", href: ROUTES.ADMIN_REPORTS, icon: "flag" },
  { label: "Research", description: "Explore aggregated participant performance.", href: ROUTES.ADMIN_RESEARCH, icon: "chart" },
  { label: "Researchers", description: "Create and manage public researcher profiles.", href: ROUTES.ADMIN_RESEARCHERS, icon: "researcher" },
];

const ADMIN_GROUPS = [
  { id: "operations", title: "Operations", description: "People, communication, and community activity.", items: ["Announcements", "Users", "Reports"] },
  { id: "configuration", title: "Platform configuration", description: "Manage the structure and behavior of Kyu-R.", items: ["Subjects", "Languages", "Platform settings"] },
  { id: "research", title: "Research", description: "Research tools and public researcher information.", items: ["Research", "Researchers"] },
];

export default function AdminOverviewPage() {
  const motionRef = useRef(null);
  const [activeRoomCount, setActiveRoomCount] = useState(null);
  const [activeRoomCountError, setActiveRoomCountError] = useState(false);
  const { platformSettings, roomCaps, finalDefenseEnabled, loadErrors, fetchSettings } = useAdminSettings();
  const { highestRole, profile } = useAuthStore();
  const canViewPlatformSettings = highestRole === "Developer";

  useEffect(() => {
    if (canViewPlatformSettings && !platformSettings) fetchSettings();
  }, [canViewPlatformSettings, platformSettings, fetchSettings]);

  useEffect(() => {
    let mounted = true;

    const refreshActiveRoomCount = async () => {
      try {
        const count = await getActiveRoomCount();
        if (!mounted) return;
        setActiveRoomCount(count);
        setActiveRoomCountError(false);
      } catch {
        if (mounted) setActiveRoomCountError(true);
      }
    };

    refreshActiveRoomCount();
    const interval = setInterval(refreshActiveRoomCount, 30_000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  const visibleShortcuts = ADMIN_SHORTCUTS.filter((item) => {
    const access = ADMIN_ROUTE_ACCESS.find((entry) => entry.href === item.href);
    return access && hasMinimumRole(highestRole, access.minRole);
  });

  const summaries = [
    { label: "Your role", value: highestRole ?? "—", note: "Current access level", symbol: "ID" },
    ...(canViewPlatformSettings ? [
      { label: "Final Defense Mode", value: finalDefenseEnabled ? "Enabled" : "Disabled", note: "Platform feature status", symbol: "FD", status: finalDefenseEnabled ? "active" : "inactive" },
      { label: "Student room cap", value: roomCaps?.studentCap != null ? String(roomCaps.studentCap) : "—", note: "Maximum active rooms", symbol: "ST" },
      { label: "Teacher room cap", value: roomCaps?.teacherCap != null ? String(roomCaps.teacherCap) : "—", symbol: "TC", note: "Maximum active rooms" },
    ] : []),
    { label: "Active rooms", value: activeRoomCount == null ? "—" : String(activeRoomCount), symbol: "AR", note: activeRoomCountError ? "Live count unavailable" : "Waiting or in progress" },
  ];

  useEffect(() => {
    const root = motionRef.current;
    if (!root) return undefined;

    const targets = Array.from(root.querySelectorAll("[data-kyu-admin-reveal]"));
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
      || document.documentElement.dataset.reducedMotion === "true";

    if (reducedMotion) return undefined;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("kyu-admin-revealed"));
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("kyu-admin-reveal-pending");
        entry.target.classList.add("kyu-admin-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });

    targets.forEach((target) => {
      target.classList.add("kyu-admin-reveal-pending");
      observer.observe(target);
    });

    return () => observer.disconnect();
  }, []);

  const groupedShortcuts = ADMIN_GROUPS.map((group) => ({
    ...group,
    items: group.items
      .map((label) => visibleShortcuts.find((item) => item.label === label))
      .filter(Boolean),
  })).filter((group) => group.items.length > 0);

  return (
    <div ref={motionRef} className="admin-page kyu-admin-overview space-y-8 sm:space-y-9">
      <header className="kyu-admin-heading" data-kyu-admin-reveal>
        <div className="flex flex-wrap items-center gap-2">
          <span className="kyu-admin-eyebrow">ADMINISTRATION</span>
          <span className="kyu-admin-context">Control center</span>
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
              Welcome back{profile?.displayName ? `, ${profile.displayName}` : ""}.
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
              Your overview of platform settings and administrative tools.
            </p>
          </div>
          <div className="kyu-admin-role-chip" aria-label={`Current role: ${highestRole ?? "Not available"}`}>
            <span className="kyu-admin-role-dot" aria-hidden="true" />
            {highestRole ?? "Role unavailable"}
          </div>
        </div>
      </header>

      <section aria-labelledby="admin-snapshot-heading" className="space-y-3.5">
        <div className="kyu-admin-section-heading" data-kyu-admin-reveal>
          <div>
            <p className="kyu-admin-section-kicker">OVERVIEW</p>
            <h2 id="admin-snapshot-heading" className="mt-1 text-base font-bold text-[var(--md-sys-color-on-surface)]">Overview</h2>
          </div>
          <span className="kyu-admin-section-meta">Current setup</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {summaries.map((item, index) => (
            <article key={item.label} className="kyu-admin-metric" data-kyu-admin-reveal style={{ "--kyu-admin-order": index }}>
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">{item.label}</p>
                <span className="kyu-admin-metric-symbol" aria-hidden="true">{item.symbol}</span>
              </div>
              <p className="mt-3 break-words font-display text-2xl font-bold leading-tight tracking-tight text-[var(--md-sys-color-on-surface)]">{item.value}</p>
              <div className="mt-2 flex min-h-5 items-center gap-2">
                {item.status && <span className={`kyu-admin-status-dot ${item.status === "active" ? "is-active" : "is-inactive"}`} aria-hidden="true" />}
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{item.note}</p>
              </div>
            </article>
          ))}
        </div>
        {canViewPlatformSettings && !platformSettings && (
          loadErrors.platformSettings ? (
            <div role="alert" className="flex flex-col gap-3 rounded-xl border border-[var(--md-sys-color-error)]/40 bg-[var(--md-sys-color-error-container)] px-4 py-3 text-sm text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between">
              <p>{loadErrors.platformSettings}</p>
              <button type="button" onClick={fetchSettings} className="min-h-10 shrink-0 rounded-full border border-current/30 px-4 font-semibold transition-colors hover:bg-[var(--md-sys-color-surface)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current">
                Retry settings
              </button>
            </div>
          ) : (
            <p role="status" className="flex items-center gap-2 px-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">
              <span className="kyu-admin-loading-dot" aria-hidden="true" />
              Loading platform configuration…
            </p>
          )
        )}
      </section>

      <section aria-labelledby="admin-management-heading" className="space-y-5">
        <div className="kyu-admin-section-heading" data-kyu-admin-reveal>
          <div>
            <p className="kyu-admin-section-kicker">WORKSPACE</p>
            <h2 id="admin-management-heading" className="mt-1 text-base font-bold text-[var(--md-sys-color-on-surface)]">Manage</h2>
            <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">Choose an area to manage.</p>
          </div>
          <span className="kyu-admin-tool-count">{visibleShortcuts.length} {visibleShortcuts.length === 1 ? "tool" : "tools"} available</span>
        </div>

        <div className="space-y-6">
          {groupedShortcuts.map((group) => (
            <section key={group.id} aria-labelledby={`admin-group-${group.id}`} className="kyu-admin-group" data-kyu-admin-reveal>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <h3 id={`admin-group-${group.id}`} className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">{group.title}</h3>
                <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">{group.description}</p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {group.items.map((item, index) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="kyu-admin-tool-card group"
                    data-kyu-admin-reveal
                    style={{ "--kyu-admin-order": index }}
                  >
                    <span aria-hidden="true" className="kyu-admin-tool-symbol"><KyuIcon name={item.icon} className="size-5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{item.label}</span>
                      <span className="mt-1 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{item.description}</span>
                    </span>
                    <span aria-hidden="true" className="kyu-admin-tool-arrow"><KyuIcon name="arrowRight" className="size-4" /></span>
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
