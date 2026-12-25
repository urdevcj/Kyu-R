import { useEffect, useRef, useState } from "react";
import UserRoleManager from "../../components/admin/UserRoleManager";
import PanelistManager from "../../components/admin/PanelistManager";
import TestingAllowlistManager from "../../components/admin/TestingAllowlistManager";
import Button from "../../components/ui/Button";
import { getPanelistList, getTestingAllowlist } from "../../services/admin.service";
import { useUiStore, useAuthStore } from "../../store";

function AccessMetric({ code, label, value, loading, detail }) {
  return (
    <div className="kyu-user-metric" data-kyu-user-reveal>
      <div className="flex items-center justify-between gap-3">
        <span className="kyu-user-metric-code">{code}</span>
        <span className="kyu-user-metric-indicator" aria-hidden="true" />
      </div>
      <div className="mt-3 flex items-end gap-2">
        <span className="kyu-user-metric-value" aria-live="polite">
          {loading ? <span className="kyu-user-metric-loading" /> : value}
        </span>
        <span className="pb-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{label}</span>
      </div>
      <p className="mt-1 text-xs text-[var(--md-sys-color-on-surface-variant)]">{detail}</p>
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
  const pageRef = useRef(null);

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

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;
    const targets = Array.from(root.querySelectorAll("[data-kyu-user-reveal]"));
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.dataset.reducedMotion === "true";
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((node) => node.classList.add("kyu-user-revealed"));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("kyu-user-pending");
        entry.target.classList.add("kyu-user-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -36px 0px" });
    targets.forEach((node, index) => {
      node.style.setProperty("--kyu-user-order", String(Math.min(index, 5)));
      node.classList.add("kyu-user-pending");
      observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={pageRef} className="admin-page kyu-admin-users-motion space-y-7 sm:space-y-9">
      <header className="kyu-user-heading" data-kyu-user-reveal>
        <div className="flex flex-wrap items-center gap-2">
          <span className="kyu-user-eyebrow">ADMINISTRATION / ACCESS</span>
          <span className="kyu-user-access-chip"><span className={canManage ? "is-enabled" : ""} />{canManage ? "Full access" : "View access"}</span>
        </div>
        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--md-sys-color-on-surface)] sm:text-3xl">User Management</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--md-sys-color-on-surface-variant)]">Manage roles and Final Defense access.</p>
          </div>
          <span className="kyu-user-policy-note">Changes apply to individual accounts</span>
        </div>
      </header>

      {(allowlistError || panelistsError) && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/25 bg-[var(--md-sys-color-error-container)] p-4 text-sm text-[var(--md-sys-color-on-error-container)]">
          <p>{[panelistsError, allowlistError].filter(Boolean).join(" ")}</p>
          <Button type="button" size="sm" variant="secondary" onClick={() => setRetryKey((key) => key + 1)}>Retry access lists</Button>
        </div>
      )}

      <section className="space-y-3" aria-label="Access overview">
        <div className="kyu-user-section-heading" data-kyu-user-reveal>
          <div><span className="kyu-user-section-code">01 / ACCESS SNAPSHOT</span><h2>Access overview</h2></div>
          <span className="kyu-user-section-hint">Account counts</span>
        </div>
        <div className="kyu-user-metrics">
          <AccessMetric code="FD / 01" label="Panelists" value={panelistsError ? "—" : panelists.length} loading={panelistsLoading} detail={panelistsError ? "Count unavailable" : "Granted panelist access"} />
          <AccessMetric code="FD / 02" label="Testing users" value={allowlistError ? "—" : allowlist.length} loading={allowlistLoading} detail={allowlistError ? "Count unavailable" : "Approved for testing access"} />
        </div>
      </section>

      <section className="kyu-user-role-section space-y-4" data-kyu-user-reveal aria-labelledby="kyu-user-roles-title">
        <div className="kyu-user-section-heading">
          <div><span className="kyu-user-section-code">02 / ACCOUNT PRIVILEGES</span><h2 id="kyu-user-roles-title">User roles</h2></div>
          <span className="kyu-user-section-hint">Search · grant · remove</span>
        </div>
        <UserRoleManager canManageHistory={canManage} />
      </section>

      <section className="space-y-4" aria-labelledby="kyu-user-final-defense-title">
        <div className="kyu-user-section-heading" data-kyu-user-reveal>
          <div><span className="kyu-user-section-code">03 / FINAL DEFENSE MODE</span><h2 id="kyu-user-final-defense-title">Special access</h2></div>
          <span className="kyu-user-section-hint">Restricted lists</span>
        </div>
        <div className="kyu-user-access-grid">
          <div className="kyu-user-access-module" data-kyu-user-reveal>
            <div className="kyu-user-module-topline"><span className="kyu-user-module-code">FD / PANEL</span><span className="kyu-user-module-state">Panel access</span></div>
            <PanelistManager
              panelists={panelists}
              loading={panelistsLoading}
              canManage={canManage}
              onPanelistAdded={(panelist) => setPanelists((current) => current.some((item) => item.userId === panelist.userId) ? current : [...current, panelist])}
              onPanelistRemoved={(userId) => setPanelists((current) => current.filter((item) => item.userId !== userId))}
            />
          </div>
          <div className="kyu-user-access-module" data-kyu-user-reveal>
            <div className="kyu-user-module-topline"><span className="kyu-user-module-code">FD / TEST</span><span className="kyu-user-module-state">Testing access</span></div>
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
