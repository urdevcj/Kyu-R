import { useEffect } from "react";
import Link from "next/link";
import PageHeader from "../../components/layout/PageHeader";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { useAuthStore } from "../../store";
import { ROUTES } from "../../utils/constants";

const ADMIN_SHORTCUTS = [
  { label: "Announcements", description: "Publish updates for students and teachers.", href: ROUTES.ADMIN_ANNOUNCEMENTS, symbol: "A" },
  { label: "Users", description: "Manage roles, panelists, and testing access.", href: ROUTES.ADMIN_USERS, symbol: "U" },
  { label: "Subjects", description: "Maintain quiz subject categories.", href: ROUTES.ADMIN_SUBJECTS, symbol: "S" },
  { label: "Languages", description: "Manage supported quiz languages.", href: ROUTES.ADMIN_LANGUAGES, symbol: "L" },
  { label: "Platform settings", description: "Configure room caps and access controls.", href: ROUTES.ADMIN_SETTINGS, symbol: "P" },
  { label: "Reports", description: "Review community-submitted reports.", href: ROUTES.ADMIN_REPORTS, symbol: "R" },
  { label: "Research", description: "Explore aggregated participant performance.", href: ROUTES.ADMIN_RESEARCH, symbol: "D" },
];

export default function AdminOverviewPage() {
  const { platformSettings, roomCaps, finalDefenseEnabled, fetchSettings } = useAdminSettings();
  const { highestRole, user } = useAuthStore();

  useEffect(() => {
    if (!platformSettings) fetchSettings();
  }, [platformSettings, fetchSettings]);

  const summaries = [
    { label: "Your role", value: highestRole ?? "—", note: "Current access level" },
    { label: "Final Defense Mode", value: finalDefenseEnabled ? "Enabled" : "Disabled", note: "Platform feature status", positive: finalDefenseEnabled },
    { label: "Student room cap", value: roomCaps?.Student != null ? String(roomCaps.Student) : "—", note: "Maximum active rooms" },
    { label: "Teacher room cap", value: roomCaps?.Teacher != null ? String(roomCaps.Teacher) : "—", note: "Maximum active rooms" },
  ];

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-fuchsia-500/20 bg-[linear-gradient(115deg,rgba(236,72,153,0.13),rgba(192,38,211,0.08)_48%,rgba(124,58,237,0.10)_100%)] p-5 shadow-[var(--shadow-card)] sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full border-[28px] border-fuchsia-500/10" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-44 w-44 rounded-full bg-violet-500/10 blur-2xl" />
        <div className="relative max-w-2xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-fuchsia-700 dark:text-fuchsia-300">ADMIN OVERVIEW</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">Welcome back{user?.displayName ? ", " + user.displayName : ""}.</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--color-text-muted)]">Here's your platform control center. Choose a management area or review the current configuration summary.</p>
        </div>
      </section>

      <section className="space-y-4">
        <PageHeader title="Platform snapshot" description="A quick look at the current administrative configuration." className="mb-0" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {summaries.map((item) => (
            <article key={item.label} className="min-w-0 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 shadow-[0_3px_12px_rgb(20_20_40/0.04)] sm:p-5">
              <p className="text-xs font-semibold text-[var(--color-text-subtle)]">{item.label}</p>
              <p className="mt-3 break-words font-display text-xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-2xl">{item.value}</p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">{item.note}</p>
              {item.positive !== undefined && <span className={"mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold " + (item.positive ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-[var(--color-bg-muted)] text-[var(--color-text-muted)]")}><span className={"h-1.5 w-1.5 rounded-full " + (item.positive ? "bg-emerald-500" : "bg-current")} />{item.positive ? "Active" : "Inactive"}</span>}
            </article>
          ))}
        </div>
        {!platformSettings && <p className="text-xs text-[var(--color-text-subtle)]">Loading platform configuration…</p>}
      </section>

      <section className="space-y-4">
        <PageHeader title="Management areas" description="Jump directly to the tools you need." className="mb-0" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {ADMIN_SHORTCUTS.map((item) => (
            <Link key={item.href} href={item.href} className="group flex min-w-0 items-start gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 shadow-[var(--shadow-card)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-fuchsia-400/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand)] sm:p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500/15 via-fuchsia-500/15 to-violet-500/15 font-display text-sm font-extrabold text-fuchsia-700 dark:from-pink-400/15 dark:via-fuchsia-400/15 dark:to-violet-400/15 dark:text-fuchsia-300 transition-transform group-hover:scale-105">{item.symbol}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-sm font-bold text-[var(--color-text)]">{item.label}</span>
                <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">{item.description}</span>
              </span>
              <span aria-hidden="true" className="mt-1 text-[var(--color-text-subtle)] transition-transform group-hover:translate-x-1 group-hover:text-fuchsia-600 dark:group-hover:text-fuchsia-300">→</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

AdminOverviewPage.layout = "admin";
