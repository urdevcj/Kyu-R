import { useEffect, useState } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { UserRoleManager } from "../../components/admin/UserRoleManager";
import { PanelistManager } from "../../components/admin/PanelistManager";
import { TestingAllowlistManager } from "../../components/admin/TestingAllowlistManager";
import { getUsers } from "../../services/admin.service";
import { useUiStore } from "../../store";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const { toast } = useUiStore();

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers(query = "") {
    setLoading(true);
    try {
      const data = await getUsers(query ? { search: query } : {});
      setUsers(data);
    } catch {
      toast.error("Could not load users.");
    } finally {
      setLoading(false);
    }
  }

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(search);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="User Management"
        description="Manage roles, panelists, and testing access."
      />

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Users
        </h2>

        <form onSubmit={handleSearch} className="flex gap-2 max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email"
            className="flex-1 px-3 py-2 rounded-[var(--radius-btn)] border border-[var(--color-border)] bg-[var(--color-bg)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-subtle)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)] focus:ring-offset-1"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-[var(--radius-btn)] bg-[var(--color-brand)] text-white text-sm font-medium hover:bg-[var(--color-brand-hover)] transition-colors touch-target"
          >
            Search
          </button>
        </form>

        <UserRoleManager
          users={users}
          loading={loading}
          onRoleChanged={(updatedUser) =>
            setUsers((prev) =>
              prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
            )
          }
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Panelists
        </h2>
        <PanelistManager />
      </section>

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Testing Allowlist
        </h2>
        <TestingAllowlistManager />
      </section>
    </div>
  );
}

AdminUsersPage.layout = "admin";