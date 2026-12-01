import { useEffect } from "react";
import Link from "next/link";
import PageHeader from "../../components/layout/PageHeader";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";
import { ADMIN_ROUTE_ACCESS, hasMinimumRole } from "../../utils/adminAccess";

const ADMIN_SHORTCUTS = [
  { label: "Announcements", description: "Publish updates for students and teachers.", href: ROUTES.ADMIN_ANNOUNCEMENTS, symbol: "A" },
  { label: "Users", description: "Manage roles, panelists, and testing access.", href: ROUTES.ADMIN_USERS, symbol: "U" },
  { label: "Subjects", description: "Maintain quiz subject categories.", href: ROUTES.ADMIN_SUBJECTS, symbol: "S" },
  { label: "Languages", description: "Manage supported quiz languages.", href: ROUTES.ADMIN_LANGUAGES, symbol: "L" },
  { label: "Platform settings", description: "Configure room caps and access controls.", href: ROUTES.ADMIN_SETTINGS, symbol: "P" },
  { label: "Reports", description: "Review community-submitted reports.", href: ROUTES.ADMIN_REPORTS, symbol: "R" },
  { label: "Research", description: "Explore aggregated participant performance.", href: ROUTES.ADMIN_RESEARCH, symbol: "D" },\n  { label: "Researchers", description: "Create and manage public researcher profiles.", href: ROUTES.ADMIN_RESEARCHERS, symbol: "R" },
];

export default function AdminOverviewPage() {
  const { platformSettings, roomCaps, finalDefenseEnabled, fetchSettings } = useAdminSettings();
  const { highestRole, profile } = useAuthStore();

  useEffect(() => {
    if (!platformSettings) fetchSettings();
  }, [platformSettings, fetchSettings]);

  const visibleShortcuts = ADMIN_SHORTCUTS.filter((item) => {
    const access = ADMIN_ROUTE_ACCESS.find((entry) => entry.href === item.href);
    return access && hasMinimumRole(highestRole, access.minRole);
  });

  const summaries = [
    { label: "Your role", value: highestRole ?? "—", note: "Current access level" },
    { label: "Final Defense Mode", value: finalDefenseEnabled ? "Enabled" : "Disabled", note: "Platform feature status", positive: finalDefenseEnabled },
    { label: "Student room cap", value: roomCaps?.studentCap != null ? String(roomCaps.studentCap) : "—", note: "Maximum active rooms" },
    { label: "Teacher room cap", value: roomCaps?.teacherCap != null ? String(roomCaps.teacherCap) : "—", note: "Maximum active rooms" },
  ];

  return (
    <div className="admin-page space-y-8 sm:space-y-10">
      <header className="border-b border-[var(--md-sys-color-outline-variant)] pb-6 sm:pb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--md-sys-color-primary)]">Administration</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">
          Welcome back{profile?.displayName ? `, ${profile.displayName}` : ""}.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--md-sys-color-on-surface-variant)]">
          Manage platform operations, review configuration, and access administrative tools.
        </p>
      </header>

      <section aria-labelledby="admin-snapshot-heading" className="space-y-4">
        <PageHeader title="Platform snapshot" description="A quick look at the current administrative configuration." className="mb-0" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summaries.map((item) => (
            <article key={item.label} className="min-w-0 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
              <p className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">{item.label}</p>
              <p className="mt-2 break-words font-display text-xl font-bold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-2xl">{item.value}</p>
              <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{item.note}</p>
              {item.positive !== undefined && (
                <span className={`mt-3 inline-flex items-center gap-2 text-xs font-semibold ${item.positive ? "text-emerald-700 dark:text-emerald-400" : "text-[var(--md-sys-color-on-surface-variant)]"}`}>
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${item.positive ? "bg-emerald-500" : "bg-[var(--md-sys-color-outline)]"}`} />
                  {item.positive ? "Active" : "Inactive"}
                </span>
              )}
            </article>
          ))}
        </div>
        {!platformSettings && <p role="status" className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Loading platform configuration…</p>}
      </section>

      <section className="space-y-4">
        <PageHeader title="Management areas" description="Open a section to manage that part of the platform." className="mb-0" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleShortcuts.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex min-w-0 items-start gap-4 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4 transition-colors hover:bg-[var(--md-sys-color-surface-container-low)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 sm:p-5"
            >
              <span aria-hidden="true" className="kyu-shape-accent h-10 w-10 shrink-0 text-sm font-bold">
                {item.symbol}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--md-sys-color-on-surface)]">{item.label}</span>
                <span className="mt-1 block text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">{item.description}</span>
              </span>
              <span aria-hidden="true" className="mt-0.5 text-[var(--md-sys-color-on-surface-variant)] transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

AdminOverviewPage.layout = "admin";
