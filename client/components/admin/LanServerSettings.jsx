import { useEffect, useState } from "react";
import { getLanServerConfig, updateLanServerConfig } from "../../services/admin.service";

export default function LanServerSettings({ canManage }) {
  const [config, setConfig] = useState(null);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getLanServerConfig().then((value) => {
      if (!active) return;
      setConfig(value);
      setDraft(value);
    }).catch((cause) => {
      if (active) setError(cause?.message || "Could not load LAN server settings.");
    });
    return () => { active = false; };
  }, []);

  function change(key, value) {
    setDraft((current) => current ? { ...current, [key]: value } : current);
  }

  async function save() {
    if (!canManage || !draft) return;
    setSaving(true);
    setError("");
    try {
      const value = await updateLanServerConfig(draft);
      setConfig(value);
      setDraft(value);
    } catch (cause) {
      setError(cause?.message || "Could not save LAN server settings.");
    } finally {
      setSaving(false);
    }
  }

  if (!draft) {
    if (error) {
      return <p role="alert" aria-atomic="true" className="text-sm text-[var(--md-sys-color-on-surface-variant)]">{error}</p>;
    }
    return <p role="status" aria-live="polite" className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Loading LAN server settings…</p>;
  }

  const numericFields = [
    { key: "maxRooms", label: "Maximum rooms", min: 1, max: 10, hint: "1–10 rooms per LAN server" },
    { key: "maxPlayersPerRoom", label: "Players per room", min: 2, max: 20, hint: "2–20 players per room" },
    { key: "maxPlayersPerServer", label: "Players per server", min: 2, max: 200, hint: "Cannot exceed rooms × players per room" },
  ];

  return (
    <div className="space-y-4" aria-busy={saving}>
      <p className="text-xs leading-5 text-[var(--md-sys-color-on-surface-variant)]">New settings apply to newly created rooms. Active rooms keep their existing limits.</p>
      {error && <p role="alert" className="rounded-xl bg-[var(--md-sys-color-error-container)] p-3 text-sm text-[var(--md-sys-color-on-error-container)]">{error}</p>}
      <div className="grid gap-3 sm:grid-cols-3">
        {numericFields.map((field) => (
          <label key={field.key} className="space-y-1.5 text-sm font-medium text-[var(--md-sys-color-on-surface)]">
            <span className="block">{field.label}</span>
            <input type="number" min={field.min} max={field.max} value={draft[field.key]} disabled={!canManage || saving} onChange={(event) => change(field.key, Number(event.target.value))} className="min-h-11 w-full rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 disabled:opacity-60" />
            <span className="block text-xs font-normal text-[var(--md-sys-color-on-surface-variant)]">{field.hint}</span>
          </label>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex items-start gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm">
          <input type="checkbox" checked={draft.allowNewRooms} disabled={!canManage || saving} onChange={(event) => change("allowNewRooms", event.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--md-sys-color-primary)]" />
          <span><span className="block font-semibold text-[var(--md-sys-color-on-surface)]">Allow new rooms</span><span className="mt-0.5 block text-xs text-[var(--md-sys-color-on-surface-variant)]">Existing rooms remain active when disabled.</span></span>
        </label>
        <label className="flex items-start gap-3 rounded-xl border border-[var(--md-sys-color-outline-variant)] p-3 text-sm">
          <input type="checkbox" checked={draft.allowNewPlayers} disabled={!canManage || saving} onChange={(event) => change("allowNewPlayers", event.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--md-sys-color-primary)]" />
          <span><span className="block font-semibold text-[var(--md-sys-color-on-surface)]">Allow new players</span><span className="mt-0.5 block text-xs text-[var(--md-sys-color-on-surface-variant)]">Existing players can reconnect if this is disabled.</span></span>
        </label>
      </div>
      {canManage && <div className="flex flex-wrap gap-2">
        <button type="button" onClick={save} disabled={saving} className="min-h-10 rounded-full bg-[var(--md-sys-color-primary)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-primary)] disabled:opacity-50">{saving ? "Saving…" : "Save LAN settings"}</button>
        <button type="button" onClick={() => { setDraft(config); setError(""); }} disabled={saving} className="min-h-10 rounded-full border border-[var(--md-sys-color-outline)] px-5 text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Reset changes</button>
      </div>}
      <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Defaults: 2 rooms, 20 players per room, 40 players per server. LAN servers refresh these settings every 30 seconds and retain their last valid configuration during cloud outages.</p>
    </div>
  );
}
