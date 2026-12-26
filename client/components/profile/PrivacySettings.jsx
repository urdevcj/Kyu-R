import { useEffect, useState } from "react";
import KyuIcon from "@/components/icons";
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
    <section className="kyu-settings-privacy overflow-hidden rounded-[1.125rem] border border-[var(--kyu-border)] bg-[var(--kyu-card)]">
      <div className="kyu-settings-privacy-heading border-b border-[var(--kyu-border)] px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]">
            <PrivacyIcon />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[var(--kyu-ink)]">Privacy</h2>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">Choose who can find and view your profile.</p>
          </div>
        </div>
      </div>

      <div className="kyu-settings-privacy-options space-y-3 p-4 sm:p-5" aria-busy={saving}>
        <p className="text-sm font-medium text-[var(--kyu-ink)]">Profile visibility</p>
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
        <div className="kyu-settings-privacy-status flex min-h-5 items-center gap-3">
          {error ? (
            <p role="alert" aria-live="assertive" className="text-xs text-[var(--kyu-error)]">{error}</p>
          ) : (
            <p role="status" aria-live="polite" aria-atomic="true" className="text-xs text-[var(--kyu-muted)]">
              {saving
                ? "Saving profile visibility…"
                : visibility === "private"
                  ? "Your profile is private and hidden from user search."
                  : "Your profile is public and visible in user search."}
            </p>
          )}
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
        ? "flex min-h-20 min-w-0 items-center gap-2.5 rounded-[.875rem] border border-[var(--kyu-purple)] bg-[var(--kyu-purple-soft)] px-3 py-3 text-left text-[var(--kyu-purple)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)] disabled:cursor-wait disabled:opacity-60"
        : "flex min-h-20 min-w-0 items-center gap-2.5 rounded-[.875rem] border border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-3 py-3 text-left text-[var(--kyu-ink)] transition-colors hover:bg-[var(--color-bg-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-purple)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--kyu-card)] disabled:cursor-wait disabled:opacity-60"}`}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-muted)] text-[var(--kyu-muted)]">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          {title}
          {selected && <span className="kyu-settings-visibility-check"><CheckIcon /></span>}
        </span>
        <span className="mt-0.5 block text-xs leading-4 text-[var(--kyu-muted)]">{description}</span>
      </span>
    </button>
  );
}

function PrivacyIcon() {
  return <KyuIcon name="shield" className="h-5 w-5" />;
}
function GlobeIcon() {
  return <KyuIcon name="globe" className="h-4 w-4" />;
}
function LockIcon() {
  return <KyuIcon name="lock" className="h-4 w-4" />;
}
function CheckIcon() {
  return <KyuIcon name="check" className="h-4 w-4" />;
}
