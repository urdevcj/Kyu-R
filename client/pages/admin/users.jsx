import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import UserRoleManager from "../../components/admin/UserRoleManager";
import PanelistManager from "../../components/admin/PanelistManager";
import TestingAllowlistManager from "../../components/admin/TestingAllowlistManager";
import { getPanelistList, getTestingAllowlist } from "../../services/admin.service";
import { useUiStore, useAuthStore } from "../../store";

export default function AdminUsersPage() {
  const highestRole = useAuthStore((state) => state.highestRole);
  const canManage = highestRole === "Developer";
  const [allowlist, setAllowlist] = useState([]);
  const [panelists, setPanelists] = useState([]);
  const [allowlistLoading, setAllowlistLoading] = useState(true);
  const [panelistsLoading, setPanelistsLoading] = useState(true);
  const { toast } = useUiStore();

  useEffect(() => {
    let active = true;
    getTestingAllowlist()
      .then((entries) => { if (active) setAllowlist(entries); })
      .catch((error) => { if (active) toast.error(error.message ?? "Could not load testing allowlist."); })
      .finally(() => { if (active) setAllowlistLoading(false); });
    getPanelistList()
      .then((entries) => { if (active) setPanelists(entries); })
      .catch((error) => { if (active) toast.error(error.message ?? "Could not load panelists."); })
      .finally(() => { if (active) setPanelistsLoading(false); });
    return () => { active = false; };
  }, [toast]);

  return (
    <div className="admin-page space-y-8 sm:space-y-10">
      <PageHeader title="User Management" description="Manage roles, panelists, and testing access." />
      <section className="space-y-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:space-y-4 sm:p-5">
        <h2 className="font-display text-lg font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]">Users</h2>
        <UserRoleManager />
      </section>
      <section className="space-y-4 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5">
        <h2 className="font-display text-base font-semibold text-[var(--color-text)]">Panelists</h2>
        <PanelistManager
          panelists={panelists}
          loading={panelistsLoading}
          canManage={canManage}
          onPanelistAdded={(panelist) => setPanelists((current) => current.some((item) => item.userId === panelist.userId) ? current : [...current, panelist])}
          onPanelistRemoved={(userId) => setPanelists((current) => current.filter((item) => item.userId !== userId))}
        />
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-base font-semibold text-[var(--color-text)]">Testing Allowlist</h2>
        <TestingAllowlistManager
          entries={allowlist}
          loading={allowlistLoading}
          canManage={canManage}
          onEntryAdded={(entry) => setAllowlist((current) => current.some((item) => item.userId === entry.userId) ? current : [...current, entry])}
          onEntryRemoved={(userId) => setAllowlist((current) => current.filter((entry) => entry.userId !== userId))}
        />
      </section>
    </div>
  );
}

AdminUsersPage.layout = "admin";
