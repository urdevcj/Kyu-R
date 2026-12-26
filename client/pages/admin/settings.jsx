import { useEffect, useState } from "react";
import KyuIcon from "@/components/icons";
import RoomCapSettings from "../../components/admin/RoomCapSettings";
import RoomQuestionMinimumSettings from "../../components/admin/RoomQuestionMinimumSettings";
import ScheduledAccessPanel from "../../components/admin/ScheduledAccessPanel";
import FinalDefenseToggle from "../../components/admin/FinalDefenseToggle";
import LanServerSettings from "../../components/admin/LanServerSettings";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { useAuthStore } from "../../store";

const SETTINGS_SECTIONS = [
  { id: "room-caps", number: "01", label: "Room capacity", detail: "Active rooms per role", icon: "users" },
  { id: "room-question-minimum", number: "02", label: "Question minimum", detail: "Required quiz questions", icon: "book" },
  { id: "scheduled-access", number: "03", label: "Scheduled access", detail: "Daily availability window", icon: "calendar" },
  { id: "final-defense", number: "04", label: "Final Defense", detail: "Restricted access mode", icon: "shield" },
  { id: "lan-server", number: "05", label: "LAN multiplayer", detail: "Local server limits", icon: "network" },
];

function StatusChip({ active, children }) {
  return (
    <span className={`kyu-platform-status ${active ? "is-active" : ""}`}>
      <span aria-hidden="true" />
      {children}
    </span>
  );
}

function SettingsSection({ id, number, icon, title, description, children }) {
  return (
    <section id={id} aria-labelledby={id + "-title"} className="kyu-platform-section scroll-mt-28">
      <div className="kyu-platform-section-heading">
        <span className="kyu-platform-section-icon"><KyuIcon name={icon} className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <div className="kyu-platform-section-kicker">SETTING {number}</div>
          <h2 id={id + "-title"}>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      <div className="kyu-platform-section-content">{children}</div>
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
    loadErrors,
    fetchRoomCaps,
    fetchScheduledAccess,
    fetchFinalDefenseStatus,
    saveRoomCaps,
    saveScheduledAccess,
    setFinalDefense,
  } = useAdminSettings();
  const [activeSection, setActiveSection] = useState("room-caps");

  const loadFailures = [
    { key: "roomCaps", label: "Room capacity", retry: fetchRoomCaps },
    { key: "scheduledAccess", label: "Scheduled access", retry: fetchScheduledAccess },
    { key: "finalDefense", label: "Final Defense mode", retry: fetchFinalDefenseStatus },
  ].filter(({ key }) => loadErrors[key]);

  useEffect(() => {
    if (!canManage) return;
    fetchRoomCaps();
    fetchScheduledAccess();
    fetchFinalDefenseStatus();
  }, [canManage, fetchRoomCaps, fetchScheduledAccess, fetchFinalDefenseStatus]);

  useEffect(() => {
    const targets = SETTINGS_SECTIONS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!targets.length || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-18% 0px -62% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  function navigateToSection(id) {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true" ? "auto" : "smooth",
      block: "start",
    });
  }

  if (!canManage) {
    return (
      <div className="admin-page mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)] p-6">
        <h1 className="text-xl font-bold text-[var(--kyu-ink)]">Developer access required</h1>
        <p className="text-sm text-[var(--kyu-muted)]">Platform settings are available only to Developer accounts.</p>
      </div>
    );
  }

  return (
    <div className="kyu-admin-platform-settings admin-page mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-5 pb-10 sm:gap-6">
      <header className="kyu-platform-header">
        <div className="kyu-platform-header-main">
          <span className="kyu-platform-header-icon"><KyuIcon name="settings" className="h-6 w-6" /></span>
          <div className="min-w-0">
            <p className="kyu-platform-eyebrow">ADMINISTRATION</p>
            <h1>Platform settings</h1>
            <p>Configure platform access and room limits.</p>
          </div>
        </div>
        <span className="kyu-platform-role"><KyuIcon name="verified" className="h-4 w-4" />Developer access</span>
      </header>

      <div className="kyu-platform-status-grid" aria-label="Current platform modes">
        <div className="kyu-platform-status-card">
          <span className="kyu-platform-status-icon"><KyuIcon name="calendar" className="h-4 w-4" /></span>
          <div><span>Scheduled access</span><strong>{scheduledAccess?.enabled ? "Enabled" : "Disabled"}</strong></div>
          <StatusChip active={Boolean(scheduledAccess?.enabled)}>{scheduledAccess?.enabled ? "Active" : "Off"}</StatusChip>
        </div>
        <div className="kyu-platform-status-card">
          <span className="kyu-platform-status-icon"><KyuIcon name="shield" className="h-4 w-4" /></span>
          <div><span>Final Defense</span><strong>{finalDefenseEnabled ? "Restricted mode" : "Normal access"}</strong></div>
          <StatusChip active={Boolean(finalDefenseEnabled)}>{finalDefenseEnabled ? "Active" : "Off"}</StatusChip>
        </div>
      </div>

      {loadFailures.length > 0 && (
        <section role="alert" aria-labelledby="settings-load-error-heading" className="kyu-platform-load-error">
          <div className="kyu-platform-load-error-icon"><KyuIcon name="warning" className="h-5 w-5" /></div>
          <div className="min-w-0 flex-1">
            <h2 id="settings-load-error-heading">Some settings could not be loaded</h2>
            <ul>{loadFailures.map(({ key, label }) => <li key={key}>{label}: {loadErrors[key]}</li>)}</ul>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {loadFailures.map(({ key, label, retry }) => (
              <button key={key} type="button" onClick={retry} className="kyu-platform-retry">Retry {label.toLowerCase()}</button>
            ))}
          </div>
        </section>
      )}

      <div className="kyu-platform-layout">
        <nav aria-label="Platform settings sections" className="kyu-platform-nav">
          <p className="kyu-platform-nav-label">SETTINGS</p>
          <div className="kyu-platform-nav-list">
            {SETTINGS_SECTIONS.map((section) => (
              <button key={section.id} type="button" onClick={() => navigateToSection(section.id)} aria-current={activeSection === section.id ? "location" : undefined} className={`kyu-platform-nav-item ${activeSection === section.id ? "is-active" : ""}`}>
                <span className="kyu-platform-nav-icon"><KyuIcon name={section.icon} className="h-[1.05rem] w-[1.05rem]" /></span>
                <span className="min-w-0 flex-1 text-left"><strong>{section.label}</strong><small>{section.detail}</small></span>
                <KyuIcon name="chevronRight" className="h-4 w-4" />
              </button>
            ))}
          </div>
        </nav>

        <main className="kyu-platform-content">
          <SettingsSection id="room-caps" number="01" icon="users" title="Room capacity" description="Set the active room limit for Student and Teacher accounts.">
            <RoomCapSettings settings={roomCaps} onSettingsUpdated={saveRoomCaps} canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="room-question-minimum" number="02" icon="book" title="Room question minimum" description="Set the minimum questions required to create a room.">
            <RoomQuestionMinimumSettings canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="scheduled-access" number="03" icon="calendar" title="Scheduled access" description="Control when selected platform features are available.">
            <ScheduledAccessPanel settings={scheduledAccess} onSettingsUpdated={saveScheduledAccess} canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="final-defense" number="04" icon="shield" title="Final Defense mode" description="Restrict access to panelists and approved testers.">
            <FinalDefenseToggle enabled={finalDefenseEnabled} onToggled={setFinalDefense} canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="lan-server" number="05" icon="network" title="LAN multiplayer" description="Configure room and player limits enforced by each local server.">
            <LanServerSettings canManage={canManage} />
          </SettingsSection>
        </main>
      </div>
    </div>
  );
}

AdminSettingsPage.layout = "admin";
