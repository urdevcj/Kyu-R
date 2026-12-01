import { useEffect, useState } from "react";
import { updateMyProfile } from "../../services/user.service";

export default function PrivacySettings({ profileVisibility = "public" }) {
  const [visibility, setVisibility] = useState(profileVisibility);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setVisibility(profileVisibility === "private" ? "private" : "public");
  }, [profileVisibility]);

  async function handleChange(nextValue) {
    if (saving || nextValue === visibility) return;
    const previous = visibility;
    setVisibility(nextValue);
    setSaving(true);
    setError("");
    try {
      await updateMyProfile({ profileVisibility: nextValue });
    } catch (err) {
      setVisibility(previous);
      setError(err?.message || "Could not update your privacy settings. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="kyu-settings-privacy overflow-hidden rounded-[var(--md-sys-shape-corner-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)]">
      <div className="kyu-settings-privacy-heading border-b border-[var(--md-sys-color-outline-variant)] px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-secondary-container)] text-[var(--md-sys-color-on-secondary-container)]">
            <PrivacyIcon />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Privacy</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Choose who can find and view your profile.</p>
          </div>
        </div>
      </div>

      <div className="kyu-settings-privacy-options space-y-3 p-4 sm:p-5" aria-busy={saving}>
        <p className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">Profile visibility</p>
        <div className="kyu-settings-visibility-grid grid grid-cols-2 gap-2" role="group" aria-label="Profile visibility">
          <VisibilityOption
            selected={visibility === "public"}
            disabled={saving}
            onClick={() => handleChange("public")}
            title="Public"
            description="Visible in user search."
            icon={<GlobeIcon />}
          />
          <VisibilityOption
            selected={visibility === "private"}
            disabled={saving}
            onClick={() => handleChange("private")}
            title="Private"
            description="Hidden from user search."
            icon={<LockIcon />}
          />
        </div>
        <div className="kyu-settings-privacy-status flex min-h-5 items-center justify-between gap-3">
          {error ? (
            <p role="alert" aria-live="assertive" className="text-xs text-[var(--md-sys-color-error)]">{error}</p>
          ) : (
            <p role="status" aria-live="polite" className="text-xs text-[var(--md-sys-color-on-surface-variant)]">Changes are saved to your account.</p>
          )}
          {saving && <span className="shrink-0 text-xs font-medium text-[var(--md-sys-color-primary)]">Saving…</span>}
        </div>
      </div>
    </section>
  );
}

function VisibilityOption({ selected, disabled, onClick, title, description, icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={`kyu-settings-visibility-option ${selected
        ? "flex min-h-20 min-w-0 items-center gap-2.5 rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-secondary-container)] px-3 py-3 text-left text-[var(--md-sys-color-on-secondary-container)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] disabled:cursor-wait disabled:opacity-60"
        : "flex min-h-20 min-w-0 items-center gap-2.5 rounded-[var(--md-sys-shape-corner-medium)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-3 py-3 text-left text-[var(--md-sys-color-on-surface)] transition-colors hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--md-sys-color-surface)] disabled:cursor-wait disabled:opacity-60"}`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--md-sys-color-surface-container-high)] text-[var(--md-sys-color-on-surface-variant)]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          {title}
          {selected && <span className="kyu-settings-visibility-check"><CheckIcon /></span>}
        </span>
        <span className="mt-0.5 block text-xs leading-4 text-[var(--md-sys-color-on-surface-variant)]">{description}</span>
      </span>
    </button>
  );
}

function PrivacyIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></svg>;
}
function GlobeIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" /></svg>;
}
function LockIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></svg>;
}
function CheckIcon() {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m4 10 4 4 8-8" /></svg>;
}
