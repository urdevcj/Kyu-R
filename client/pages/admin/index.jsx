import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { useAuthStore } from "../../store";
import { formatRank } from "../../utils/formatters";

export default function AdminOverviewPage() {
  const { platformSettings, roomCaps, finalDefenseEnabled, fetchSettings } =
    useAdminSettings();
  const { highestRole, user } = useAuthStore();

  useEffect(() => {
    if (!platformSettings) {
      fetchSettings();
    }
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        description="Platform status and configuration summary."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <SummaryCard
          label="Your Role"
          value={highestRole}
        />
        <SummaryCard
          label="Final Defense Mode"
          value={finalDefenseEnabled ? "Enabled" : "Disabled"}
          highlight={finalDefenseEnabled}
        />
        <SummaryCard
          label="Student Room Cap"
          value={roomCaps?.Student != null ? `${roomCaps.Student} rooms` : "—"}
        />
        <SummaryCard
          label="Teacher Room Cap"
          value={roomCaps?.Teacher != null ? `${roomCaps.Teacher} rooms` : "—"}
        />
        <SummaryCard
          label="Logged in as"
          value={user?.displayName ?? "—"}
        />
        <SummaryCard
          label="Platform Settings"
          value={platformSettings ? "Loaded" : "Loading…"}
        />
      </div>
    </div>
  );
}

AdminOverviewPage.layout = "admin";

function SummaryCard({ label, value, highlight }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5 space-y-1">
      <p className="text-xs font-semibold text-[var(--color-text-subtle)] uppercase tracking-wider">
        {label}
      </p>
      <p
        className={
          highlight
            ? "font-display font-bold text-lg text-[var(--color-brand)]"
            : "font-display font-bold text-lg text-[var(--color-text)]"
        }
      >
        {value}
      </p>
    </div>
  );
}