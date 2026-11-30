import { useEffect } from "react";
import PageHeader from "../../components/layout/PageHeader";
import RoomCapSettings from "../../components/admin/RoomCapSettings";
import RoomQuestionMinimumSettings from "../../components/admin/RoomQuestionMinimumSettings";
import ScheduledAccessPanel from "../../components/admin/ScheduledAccessPanel";
import FinalDefenseToggle from "../../components/admin/FinalDefenseToggle";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { useAuthStore } from "../../store";

function SettingsSection({ id, number, title, description, children, className = "" }) {
  return (
    <section
      id={id}
      aria-labelledby={id + "-title"}
      className={`min-w-0 rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] p-4 sm:p-5 lg:p-6 ${className}`}
    >
      <div className="mb-5 flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-sm font-semibold tabular-nums text-[var(--md-sys-color-on-secondary-container)]"
        >
          {number}
        </span>
        <div className="min-w-0">
          <h2 id={id + "-title"} className="text-base font-semibold tracking-tight text-[var(--md-sys-color-on-surface)]">
            {title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
            {description}
          </p>
        </div>
      </div>
      {children}
    </section>
  );
}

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
  }, [fetchRoomCaps, fetchScheduledAccess, fetchFinalDefenseStatus]);

  return (
    <div className="admin-page mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-6 pb-8 sm:gap-8">
      <PageHeader
        title="Platform settings"
        description="Control platform-wide limits, access availability, and special operating modes."
        className="mb-0"
      />

      <div className="flex flex-wrap items-center gap-2" aria-label="Settings access information">
        <span className="inline-flex min-h-8 items-center gap-2 rounded-full bg-[var(--md-sys-color-surface-container)] px-3 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
          <span className="h-2 w-2 rounded-full bg-[var(--md-sys-color-primary)]" aria-hidden="true" />
          Platform-wide controls
        </span>
        <span className="inline-flex min-h-8 items-center rounded-full border border-[var(--md-sys-color-outline-variant)] px-3 text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
          {canManage ? "Developer access" : "Final Defense: view only"}
        </span>
      </div>

      {!canManage && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container)] p-4"
        >
          <svg viewBox="0 0 24 24" fill="none" className="mt-0.5 h-5 w-5 shrink-0 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden="true">
            <path d="M12 3.75 19.25 7v5.1c0 4.2-2.9 7.1-7.25 8.9-4.35-1.8-7.25-4.7-7.25-8.9V7L12 3.75Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M12 8v4m0 3h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <div className="min-w-0">
            <p className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">Some controls are restricted</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
              You can review platform settings, but only Developer accounts can change platform limits and operating modes.
            </p>
          </div>
        </div>
      )}

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-2 xl:gap-5">
        <SettingsSection
          id="room-caps"
          number="01"
          title="Room capacity"
          description="Set the maximum number of active rooms that Student and Teacher accounts can host."
        >
          <RoomCapSettings settings={roomCaps} onSettingsUpdated={saveRoomCaps} />
        </SettingsSection>

        <SettingsSection
          id="room-question-minimum"
          number="02"
          title="Room question minimum"
          description="Set the minimum question pool required before anyone can create a multiplayer room."
        >
          <RoomQuestionMinimumSettings canManage={canManage} />
        </SettingsSection>

        <SettingsSection
          id="scheduled-access"
          number="03"
          title="Scheduled access"
          description="Define when platform access is available and which areas the schedule affects."
        >
          <ScheduledAccessPanel
            settings={scheduledAccess}
            onSettingsUpdated={saveScheduledAccess}
          />
        </SettingsSection>

        <SettingsSection
          id="final-defense"
          number="04"
          title="Final Defense mode"
          description="Temporarily restrict platform access to panelists and allowlisted testers."
          className="xl:col-span-2"
        >
          <FinalDefenseToggle
            enabled={finalDefenseEnabled}
            onToggled={setFinalDefense}
            canManage={canManage}
          />
        </SettingsSection>
      </div>
    </div>
  );
}

AdminSettingsPage.layout = "admin";
