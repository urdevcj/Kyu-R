import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import RoomCapSettings from "../../components/admin/RoomCapSettings";
import ScheduledAccessPanel from "../../components/admin/ScheduledAccessPanel";
import FinalDefenseToggle from "../../components/admin/FinalDefenseToggle";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { useAuthStore } from "../../store";

export default function AdminSettingsPage() {
  const highestRole = useAuthStore((state) => state.highestRole);
  const canManage = highestRole === "Developer";
  const {
    roomCaps,
    scheduledAccess,
    finalDefenseEnabled,
    fetchRoomCaps,
    fetchScheduledAccess,
    fetchFinalDefenseStatus,
    saveRoomCaps,
    saveScheduledAccess,
    setFinalDefense,
  } = useAdminSettings();

  useEffect(() => {
    fetchRoomCaps();
    fetchScheduledAccess();
    fetchFinalDefenseStatus();
  }, []);

  return (
    <div className="space-y-7">
      <PageHeader
        title="Platform Settings"
        description="Configure room limits, access windows, and research mode."
      />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--color-text)]">
          Room Caps
        </h2>
        <RoomCapSettings settings={roomCaps} onSettingsUpdated={saveRoomCaps} />
      </section>

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Scheduled Access
        </h2>
        <ScheduledAccessPanel
          settings={scheduledAccess}
          onSettingsUpdated={saveScheduledAccess}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Final Defense Mode
        </h2>
        <FinalDefenseToggle
          enabled={finalDefenseEnabled}
          onToggled={setFinalDefense}
          canManage={canManage}
        />
      </section>
    </div>
  );
}

AdminSettingsPage.layout = "admin";