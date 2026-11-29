import { useEffect, useState } from "react";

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
    <section className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] shadow-sm">
      <div className="border-b border-[var(--color-border)] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500/10 via-fuchsia-500/10 to-violet-500/10 text-fuchsia-700 dark:from-pink-400/15 dark:via-fuchsia-400/15 dark:to-violet-400/15 dark:text-fuchsia-300">
            <AppearanceIcon />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[var(--color-text)]">Appearance & accessibility</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Adjust how Kyu-R looks and moves on this device.</p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-[var(--color-border)]">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <label htmlFor="kyur-theme" className="text-sm font-semibold text-[var(--color-text)]">Color theme</label>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Choose light, dark, or follow your device setting.</p>
          </div>
          <select
            id="kyur-theme"
            value={preferences.theme}
            disabled={!ready}
            onChange={(event) => updatePreferences({ theme: event.target.value })}
            className="min-h-11 w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-3 text-sm font-medium text-[var(--color-text)] outline-none transition focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/15 sm:w-44"
          >
            <option value="system">System default</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--color-text)]">Reduce motion</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Limit interface animations and transitions.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.reducedMotion}
            aria-label="Reduce motion"
            disabled={!ready}
            onClick={() => updatePreferences({ reducedMotion: !preferences.reducedMotion })}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-2 disabled:opacity-50 ${preferences.reducedMotion ? "bg-gradient-to-r from-pink-500 via-fuchsia-600 to-violet-600" : "bg-[var(--color-border-strong)]"}`}
          >
            <span className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${preferences.reducedMotion ? "translate-x-6" : "translate-x-1"}`} />
          </button>
        </div>
      </div>
      <p className="px-4 pb-4 text-xs text-[var(--color-text-subtle)] sm:px-5">These preferences are saved in this browser and do not change your account on other devices.</p>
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
