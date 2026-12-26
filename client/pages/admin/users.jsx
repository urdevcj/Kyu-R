import { useEffect, useState } from "react";
import UserRoleManager from "../../components/admin/UserRoleManager";
import PanelistManager from "../../components/admin/PanelistManager";
import TestingAllowlistManager from "../../components/admin/TestingAllowlistManager";
import Button from "../../components/ui/Button";
import { KyuIcon } from "../../components/icons";
import { getPanelistList, getTestingAllowlist } from "../../services/admin.service";
import { useUiStore, useAuthStore } from "../../store";

function AccessMetric({ label, value, loading, detail, icon, tone }) {
  const tones = {
    violet: "bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]",
    teal: "bg-[var(--kyu-teal-soft)] text-[var(--kyu-teal)]",
  };

  return (
    <article className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-4 shadow-[0_2px_0_rgba(35,25,55,0.035)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-bold text-[var(--kyu-muted)]">{label}</p>
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tones[tone] || tones.violet}`} aria-hidden="true">
          <KyuIcon name={icon} className="size-5" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-extrabold leading-none tracking-tight text-[var(--kyu-ink)]" aria-live="polite">
        {loading ? <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-[var(--color-bg-muted)] motion-reduce:animate-none" aria-label="Loading" /> : value}
      </p>
      <p className="mt-2 text-xs leading-5 text-[var(--kyu-muted)]">{detail}</p>
    </article>
  );
}

function SectionHeading({ eyebrow, title, detail, icon }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" aria-hidden="true">
          <KyuIcon name={icon} className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[0.625rem] font-extrabold uppercase tracking-[0.13em] text-[var(--kyu-purple)]">{eyebrow}</p>
          <h2 className="mt-0.5 text-lg font-extrabold tracking-tight text-[var(--kyu-ink)]">{title}</h2>
        </div>
      </div>
      {detail && <span className="text-xs font-semibold text-[var(--kyu-muted)]">{detail}</span>}
    </div>
  );
}

export default function AdminUsersPage() {
  const highestRole = useAuthStore((state) => state.highestRole);
  const canManage = highestRole === "Developer";
  const [allowlist, setAllowlist] = useState([]);
  const [panelists, setPanelists] = useState([]);
  const [allowlistLoading, setAllowlistLoading] = useState(true);
  const [panelistsLoading, setPanelistsLoading] = useState(true);
  const [allowlistError, setAllowlistError] = useState("");
  const [panelistsError, setPanelistsError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const { toast } = useUiStore();

  useEffect(() => {
    let active = true;
    setAllowlistLoading(true);
    setPanelistsLoading(true);
    setAllowlistError("");
    setPanelistsError("");
    getTestingAllowlist()
      .then((entries) => { if (active) setAllowlist(entries); })
      .catch((error) => {
        if (!active) return;
        const message = error?.message ?? "Could not load testing allowlist.";
        setAllowlistError(message);
        toast.error(message);
      })
      .finally(() => { if (active) setAllowlistLoading(false); });
    getPanelistList()
      .then((entries) => { if (active) setPanelists(entries); })
      .catch((error) => {
        if (!active) return;
        const message = error?.message ?? "Could not load panelists.";
        setPanelistsError(message);
        toast.error(message);
      })
      .finally(() => { if (active) setPanelistsLoading(false); });
    return () => { active = false; };
  }, [toast, retryKey]);

  return (
    <div className="admin-page min-w-0 space-y-7 sm:space-y-8">
      <header className="relative isolate overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--kyu-purple)_20%,var(--kyu-border))] bg-[linear-gradient(112deg,var(--kyu-purple-soft),var(--kyu-card)_68%,var(--kyu-teal-soft))] p-5 shadow-[0_3px_0_rgba(94,53,177,0.06)] sm:rounded-3xl sm:p-7 lg:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--kyu-purple)]/15 bg-[var(--kyu-card)]/85 px-3 py-1.5 text-[0.65rem] font-extrabold uppercase tracking-[0.12em] text-[var(--kyu-purple)]">
              <KyuIcon name="users" className="size-3.5" />
              People and access
            </div>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--kyu-ink)] sm:text-3xl lg:text-4xl">
              User management
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--kyu-muted)] sm:text-[0.95rem]">
              Manage account roles and access for Final Defense.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]/90 px-3.5 py-2.5 shadow-sm">
            <span className="flex size-8 items-center justify-center rounded-lg bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" aria-hidden="true">
              <KyuIcon name="shield" className="size-4" />
            </span>
            <span>
              <span className="block text-[0.625rem] font-bold uppercase tracking-wider text-[var(--kyu-muted)]">Access level</span>
              <span className="block text-sm font-extrabold text-[var(--kyu-ink)]">{canManage ? "Developer" : highestRole ?? "Unavailable"}</span>
            </span>
          </div>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 -z-0 size-52 rounded-full border-[1.5rem] border-[var(--kyu-purple)]/5 sm:-right-4 sm:size-64" />
      </header>

      {(allowlistError || panelistsError) && (
        <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-[var(--kyu-error)]/35 bg-[var(--kyu-coral-soft)] p-4 text-sm text-[var(--kyu-ink)] sm:flex-row sm:items-center sm:justify-between">
          <p>{[panelistsError, allowlistError].filter(Boolean).join(" ")}</p>
          <Button type="button" size="sm" variant="secondary" onClick={() => setRetryKey((key) => key + 1)}>
            Retry access lists
          </Button>
        </div>
      )}

      <section aria-labelledby="access-overview-title" className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.13em] text-[var(--kyu-purple)]">At a glance</p>
            <h2 id="access-overview-title" className="mt-1 text-lg font-extrabold tracking-tight text-[var(--kyu-ink)]">Access overview</h2>
          </div>
          <span className="text-xs font-semibold text-[var(--kyu-muted)]">Final Defense access</span>
        </div>
        <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          <AccessMetric
            label="Panelists"
            value={panelistsError ? "—" : panelists.length}
            loading={panelistsLoading}
            detail={panelistsError ? "Count unavailable" : "Granted panel access"}
            icon="users"
            tone="violet"
          />
          <AccessMetric
            label="Testing users"
            value={allowlistError ? "—" : allowlist.length}
            loading={allowlistLoading}
            detail={allowlistError ? "Count unavailable" : "Approved for testing access"}
            icon="checkCircle"
            tone="teal"
          />
        </div>
      </section>

      <section aria-labelledby="user-roles-title" className="space-y-4">
        <SectionHeading eyebrow="Account privileges" title="User roles" detail="Search and manage accounts" icon="shield" />
        <UserRoleManager canManageHistory={canManage} />
      </section>

      <section aria-labelledby="special-access-title" className="space-y-4">
        <div>
          <SectionHeading eyebrow="Final Defense" title="Special access" detail="Restricted access lists" icon="lock" />
          <p id="special-access-title" className="sr-only">Special access</p>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-3 shadow-[0_2px_0_rgba(35,25,55,0.035)] sm:p-4">
            <PanelistManager
              panelists={panelists}
              loading={panelistsLoading}
              canManage={canManage}
              onPanelistAdded={(panelist) => setPanelists((current) => current.some((item) => item.userId === panelist.userId) ? current : [...current, panelist])}
              onPanelistRemoved={(userId) => setPanelists((current) => current.filter((item) => item.userId !== userId))}
            />
          </div>
          <div className="min-w-0 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-3 shadow-[0_2px_0_rgba(35,25,55,0.035)] sm:p-4">
            <TestingAllowlistManager
              entries={allowlist}
              loading={allowlistLoading}
              canManage={canManage}
              onEntryAdded={(entry) => setAllowlist((current) => current.some((item) => item.userId === entry.userId) ? current : [...current, entry])}
              onEntryRemoved={(userId) => setAllowlist((current) => current.filter((entry) => entry.userId !== userId))}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

AdminUsersPage.layout = "admin";
