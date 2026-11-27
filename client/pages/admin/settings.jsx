import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import { RoomCapSettings } from "../../components/admin/RoomCapSettings";
import { ScheduledAccessPanel } from "../../components/admin/ScheduledAccessPanel";
import { FinalDefenseToggle } from "../../components/admin/FinalDefenseToggle";
import { useAdminSettings } from "../../hooks/useAdminSettings";

export default function AdminSettingsPage() {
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
    <div className="space-y-8">
      <PageHeader
        title="Platform Settings"
        description="Configure room limits, access windows, and research mode."
      />

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Room Caps
        </h2>
        <RoomCapSettings caps={roomCaps} onSave={saveRoomCaps} />
      </section>

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Scheduled Access
        </h2>
        <ScheduledAccessPanel
          config={scheduledAccess}
          onSave={saveScheduledAccess}
        />
      </section>

      <section className="space-y-4">
        <h2 className="font-display font-semibold text-base text-[var(--color-text)]">
          Final Defense Mode
        </h2>
        <FinalDefenseToggle
          enabled={finalDefenseEnabled}
          onToggle={setFinalDefense}
        />
      </section>
    </div>
  );
}

AdminSettingsPage.layout = "admin";