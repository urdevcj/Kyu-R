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
  { id: "room-caps", number: "01", label: "Room capacity", short: "Capacity", detail: "Active room limits" },
  { id: "room-question-minimum", number: "02", label: "Question minimum", short: "Question pool", detail: "Room creation threshold" },
  { id: "scheduled-access", number: "03", label: "Scheduled access", short: "Access schedule", detail: "Daily availability window" },
  { id: "final-defense", number: "04", label: "Final Defense", short: "Defense mode", detail: "Restricted access mode" },
  { id: "lan-server", number: "05", label: "LAN multiplayer", short: "LAN capacity", detail: "Local server limits" },
];

function StatusMark({ active = false, neutral = false }) {
  return <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${active ? "bg-emerald-500" : neutral ? "bg-[var(--md-sys-color-primary)]" : "bg-[var(--md-sys-color-outline)]"}`} />;
}

function SettingsSection({ id, number, title, description, children, className = "" }) {
  return (
    <section id={id} data-kyu-settings-reveal aria-labelledby={id + "-title"} className={`kyu-settings-section min-w-0 scroll-mt-28 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] ${className}`}>
      <div className="flex items-start gap-3 border-b border-[var(--md-sys-color-outline-variant)] px-4 py-4 sm:px-5">
        <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--md-sys-color-surface-container-high)] text-[.68rem] font-bold tabular-nums text-[var(--md-sys-color-primary)]">{number}</span>
        <div className="min-w-0">
          <h2 id={id + "-title"} className="text-[.96rem] font-bold tracking-tight text-[var(--md-sys-color-on-surface)]">{title}</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
        </div>
      </div>
      <div className="min-w-0 p-4 sm:p-5">{children}</div>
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
    const root = document.querySelector(".kyu-admin-settings");
    if (!root) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reducedMotion === "true";
    const revealNodes = root.querySelectorAll("[data-kyu-settings-reveal]");
    if (reduced || !("IntersectionObserver" in window)) {
      revealNodes.forEach((node) => node.classList.add("kyu-settings-revealed"));
      return undefined;
    }
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("kyu-settings-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    revealNodes.forEach((node, index) => {
      node.style.setProperty("--kyu-settings-order", String(Math.min(index, 4)));
      revealObserver.observe(node);
    });
    return () => revealObserver.disconnect();
  }, []);

  useEffect(() => {
    const targets = SETTINGS_SECTIONS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!targets.length || !("IntersectionObserver" in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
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
      <div className="admin-page mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-6">
        <h1 className="text-xl font-bold text-[var(--md-sys-color-on-surface)]">Administrator access required</h1>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Platform settings and limits are available only to Developer accounts.</p>
      </div>
    );
  }

  return (
    <div className="kyu-admin-settings admin-page mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-5 pb-10 sm:gap-6">
      <header data-kyu-settings-reveal className="kyu-settings-heading min-w-0">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="kyu-settings-eyebrow">ADMINISTRATION / CONFIGURATION</p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-[-.045em] text-[var(--md-sys-color-on-surface)] sm:text-3xl">Platform settings</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">Manage limits, access, and operating modes.</p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Settings permissions">
            <span className="kyu-settings-access-chip"><StatusMark neutral />{canManage ? "Developer access" : "Read-only access"}</span>
            <span className="kyu-settings-access-chip"><StatusMark active={Boolean(scheduledAccess?.enabled)} />Schedule {scheduledAccess?.enabled ? "enabled" : "off"}</span>
            <span className="kyu-settings-access-chip"><StatusMark active={Boolean(finalDefenseEnabled)} />Defense {finalDefenseEnabled ? "active" : "inactive"}</span>
          </div>
        </div>
        
      </header>

      {loadFailures.length > 0 && (
        <section
          role="alert"
          aria-labelledby="settings-load-error-heading"
          className="flex flex-col gap-3 rounded-2xl border border-[var(--md-sys-color-error)]/40 bg-[var(--md-sys-color-error-container)] p-4 text-[var(--md-sys-color-on-error-container)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 id="settings-load-error-heading" className="text-sm font-semibold">Some settings could not be loaded</h2>
            <ul className="mt-1 space-y-1 text-sm">
              {loadFailures.map(({ key, label }) => <li key={key}>{label}: {loadErrors[key]}</li>)}
            </ul>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {loadFailures.map(({ key, label, retry }) => (
              <button
                key={key}
                type="button"
                onClick={retry}
                className="min-h-10 rounded-full border border-current/30 px-4 text-sm font-semibold transition-colors hover:bg-[var(--md-sys-color-surface)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-error-container)]"
              >
                Retry {label.toLowerCase()}
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[205px_minmax(0,1fr)] xl:gap-6">
        <nav aria-label="Platform settings sections" className="kyu-settings-nav min-w-0">
          <p className="kyu-settings-nav-label hidden xl:block">SETTINGS</p>
          <div className="kyu-settings-nav-list">
            {SETTINGS_SECTIONS.map((section) => (
              <button key={section.id} type="button" onClick={() => navigateToSection(section.id)} aria-current={activeSection === section.id ? "location" : undefined} className="kyu-settings-nav-item">
                <span className="kyu-settings-nav-number">{section.number}</span>
                <span className="min-w-0 text-left"><span className="kyu-settings-nav-title">{section.label}</span><span className="kyu-settings-nav-detail">{section.detail}</span></span>
                <KyuIcon name="chevronRight" className="h-4 w-4" />
              </button>
            ))}
          </div>
          <div className="kyu-settings-nav-foot hidden xl:block"><span className="kyu-settings-nav-foot-mark" />Platform-wide changes</div>
        </nav>

        <main className="flex min-w-0 flex-col gap-4">
          <SettingsSection id="room-caps" number="01" title="Room capacity" description="Set the room limit for Student and Teacher accounts.">
            <RoomCapSettings settings={roomCaps} onSettingsUpdated={saveRoomCaps} canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="room-question-minimum" number="02" title="Room question minimum" description="Set the minimum questions required to create a room.">
            <RoomQuestionMinimumSettings canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="scheduled-access" number="03" title="Scheduled access" description="Set access hours and affected areas.">
            <ScheduledAccessPanel settings={scheduledAccess} onSettingsUpdated={saveScheduledAccess} canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="final-defense" number="04" title="Final Defense mode" description="Limit access to panelists and approved testers.">
            <FinalDefenseToggle enabled={finalDefenseEnabled} onToggled={setFinalDefense} canManage={canManage} />
          </SettingsSection>
          <SettingsSection id="lan-server" number="05" title="LAN multiplayer capacity" description="Configure the room and player limits enforced by each dedicated local server.">
            <LanServerSettings canManage={canManage} />
          </SettingsSection>
        </main>
      </div>
    </div>
  );
}

AdminSettingsPage.layout = "admin";
