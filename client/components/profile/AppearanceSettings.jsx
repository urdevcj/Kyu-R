import { useEffect, useState } from "react";
import Selection from "@/components/ui/Selection";
import Switch from "@/components/ui/Switch";

const STORAGE_KEY = "kyu-r:appearance:v1";
const DEFAULT_PREFERENCES = { theme: "system", reducedMotion: false };

function readPreferences() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    return {
      theme: ["system", "light", "dark"].includes(stored?.theme) ? stored.theme : "system",
      reducedMotion: Boolean(stored?.reducedMotion),
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function applyPreferences(preferences) {
  const root = document.documentElement;
  const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const dark = preferences.theme === "dark" || (preferences.theme === "system" && systemDark);
  root.classList.toggle("dark", Boolean(dark));
  root.dataset.reducedMotion = preferences.reducedMotion ? "true" : "false";
}

export default function AppearanceSettings() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const initial = readPreferences();
    setPreferences(initial);
    applyPreferences(initial);
    setReady(true);

    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const handleSystemTheme = () => {
      setPreferences((current) => {
        if (current.theme === "system") applyPreferences(current);
        return current;
      });
    };
    media?.addEventListener?.("change", handleSystemTheme);
    return () => media?.removeEventListener?.("change", handleSystemTheme);
  }, []);

  function updatePreferences(patch) {
    setPreferences((current) => {
      const next = { ...current, ...patch };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      applyPreferences(next);
      return next;
    });
  }

  return (
    <section className="overflow-hidden rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] shadow-[var(--md-sys-elevation-level1)]">
      <div className="border-b border-[var(--md-sys-color-outline-variant)] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-primary)]">
            <AppearanceIcon />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--md-sys-color-on-surface)]">Appearance & accessibility</h2>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Adjust how Kyu-R looks and moves on this device.</p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-[var(--md-sys-color-outline-variant)]">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <label htmlFor="kyur-theme" className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Color theme</label>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Choose light, dark, or follow your device setting.</p>
          </div>
          <Selection
            id="kyur-theme"
            value={preferences.theme}
            disabled={!ready}
            onChange={(theme) => updatePreferences({ theme })}
            searchable={false}
            clearable={false}
            className="sm:max-w-56"
            options={[
              { value: "system", label: "System default" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Reduce motion</p>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Limit interface animations and transitions.</p>
          </div>
          <Switch
            checked={preferences.reducedMotion}
            onChange={(event) => updatePreferences({ reducedMotion: event.target.checked })}
            disabled={!ready}
            label="Reduce motion"
            description="Limit interface animations and transitions."
            className="shrink-0"
          />
        </div>
      </div>
      <p className="px-4 pb-4 text-xs text-[var(--md-sys-color-on-surface-variant)] sm:px-5">These preferences are saved in this browser and do not change your account on other devices.</p>
    </section>
  );
}

function AppearanceIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18a9 9 0 0 0 0-18Z" />
    </svg>
  );
}
