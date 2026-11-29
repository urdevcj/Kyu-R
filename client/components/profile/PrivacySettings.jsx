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
    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-sm">
      <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 text-fuchsia-700 dark:from-pink-400/15 dark:via-fuchsia-400/15 dark:to-violet-400/15 dark:text-fuchsia-300"><PrivacyIcon /></div>
          <div>
            <h2 className="text-sm font-bold text-[var(--color-text)]">Privacy</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Control who can find and view your profile.</p>
          </div>
        </div>
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        <p className="text-sm font-semibold text-[var(--color-text)]">Profile visibility</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <VisibilityOption
            selected={visibility === "public"}
            disabled={saving}
            onClick={() => handleChange("public")}
            title="Public"
            description="Your profile can appear in Kyu-R user search and be viewed by signed-in users."
            icon={<GlobeIcon />}
          />
          <VisibilityOption
            selected={visibility === "private"}
            disabled={saving}
            onClick={() => handleChange("private")}
            title="Private"
            description="Your profile is hidden from user search and public profile lookups."
            icon={<LockIcon />}
          />
        </div>
        <div className="flex min-h-5 items-center justify-between gap-3">
          {error ? <p role="alert" className="text-xs text-[var(--color-error)]">{error}</p> : <p className="text-xs text-[var(--color-text-subtle)]">Saved to your account and synced across devices.</p>}
          {saving && <span className="shrink-0 text-xs font-medium text-[var(--color-brand)]">Saving…</span>}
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
      className={`flex min-h-28 items-start gap-3 rounded-xl border p-3 text-left transition-all duration-200 hover:border-fuchsia-400/70 disabled:cursor-wait disabled:opacity-70 ${selected ? "border-fuchsia-400 bg-gradient-to-r from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 ring-1 ring-fuchsia-500/20 dark:from-pink-400/10 dark:via-fuchsia-400/10 dark:to-violet-400/10" : "border-[var(--color-border)] bg-[var(--color-bg-subtle)]"}`}
    >
      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-brand-gradient text-white" : "bg-[var(--color-bg-muted)] text-[var(--color-text-muted)]"}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">{title}{selected && <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-500" />}</span>
        <span className="mt-1 block text-xs leading-5 text-[var(--color-text-muted)]">{description}</span>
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
