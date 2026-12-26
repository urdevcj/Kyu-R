import { useEffect, useState } from "react";
import { KyuIcon } from "@/components/icons";
import Switch from "@/components/ui/Switch";
import { applyFontFamily, DEFAULT_FONT_FAMILY } from "@/utils/appearanceFonts";

const STORAGE_KEY = "kyu-r:appearance:v1";
const DEFAULT_PREFERENCES = { theme: "system", colorTheme: "default", reducedMotion: false, forceFullScreen: false };
const COLOR_THEMES = [
  { value: "default", label: "Rose", color: "#9d1b81" },
  { value: "violet", label: "Violet", color: "#6750a4" },
  { value: "blue", label: "Ocean", color: "#3565b8" },
  { value: "teal", label: "Teal", color: "#006a60" },
  { value: "green", label: "Forest", color: "#496b2d" },
  { value: "orange", label: "Amber", color: "#925000" },
];
const THEMES = [
  { value: "system", label: "System", description: "Follow device" },
  { value: "light", label: "Light", description: "Bright surfaces" },
  { value: "dark", label: "Dark", description: "Low-light view" },
];

function readPreferences() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    return {
      theme: ["system", "light", "dark"].includes(stored?.theme) ? stored.theme : "system",
      colorTheme: COLOR_THEMES.some((item) => item.value === stored?.colorTheme) ? stored.colorTheme : "default",
      reducedMotion: Boolean(stored?.reducedMotion),
      forceFullScreen: Boolean(stored?.forceFullScreen),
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
  root.dataset.colorTheme = COLOR_THEMES.some((item) => item.value === preferences.colorTheme) ? preferences.colorTheme : "default";
  root.dataset.reducedMotion = preferences.reducedMotion ? "true" : "false";
  applyFontFamily(DEFAULT_FONT_FAMILY, "adaptive");
}

export default function AppearanceSettings() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);
  const [fullScreenSupported, setFullScreenSupported] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  useEffect(() => {
    const fullScreenAvailable = Boolean(
      document.fullscreenEnabled &&
      typeof document.documentElement.requestFullscreen === "function"
    );
    setFullScreenSupported(fullScreenAvailable);

    const initial = readPreferences();
    if (!fullScreenAvailable && initial.forceFullScreen) {
      initial.forceFullScreen = false;
    }
    setPreferences(initial);
    applyPreferences(initial);
    setReady(true);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    } catch {}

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
    const next = { ...preferences, ...patch };
    setPreferences(next);
    applyPreferences(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaveStatus("Saved on this device.");
    } catch {
      setSaveStatus("Applied for this session; unable to save on this device.");
    }
  }

  function handleForceFullScreenChange(event) {
    const enabled = event.target.checked;
    updatePreferences({ forceFullScreen: enabled });
    if (enabled) {
      const request = document.documentElement.requestFullscreen;
      if (typeof request === "function") {
        request.call(document.documentElement).catch(() => {});
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  return (
    <section id="settings-appearance" aria-labelledby="settings-appearance-title" className="kyu-settings-panel overflow-hidden rounded-2xl border border-[var(--kyu-border)] bg-[var(--kyu-card)]">
      <div className="flex items-center gap-3 border-b border-[var(--kyu-border)] px-4 py-4 sm:px-5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]">
          <KyuIcon name="appearance" className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 id="settings-appearance-title" className="text-base font-bold text-[var(--kyu-ink)]">Appearance</h2>
          <p className="mt-0.5 text-sm text-[var(--kyu-muted)]">Set the look and feel of this device.</p>
        </div>
      </div>

      <div className="divide-y divide-[var(--kyu-border)]">
        <div className="space-y-3 p-4 sm:p-5">
          <div>
            <h3 className="text-sm font-semibold text-[var(--kyu-ink)]">Theme</h3>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">Choose how Kyu-R appears.</p>
          </div>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Color theme">
            {THEMES.map((item) => {
              const selected = preferences.theme === item.value;
              return (
                <button key={item.value} type="button" disabled={!ready} aria-pressed={selected} onClick={() => updatePreferences({ theme: item.value })} className={`flex min-h-[4.5rem] min-w-0 flex-col items-start justify-center gap-1 rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] disabled:opacity-60 ${selected ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple-soft)] text-[var(--kyu-purple)]" : "border-[var(--kyu-border)] bg-[var(--color-bg-muted)] text-[var(--kyu-ink)] hover:border-[var(--kyu-border-strong)]"}`}>
                  <span className="flex w-full items-center justify-between gap-1 text-sm font-semibold">
                    {item.label}
                    {selected && <KyuIcon name="checkCircle" className="size-4 shrink-0" />}
                  </span>
                  <span className="text-xs text-[var(--kyu-muted)]">{item.description}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          <div>
            <h3 className="text-sm font-semibold text-[var(--kyu-ink)]">Accent color</h3>
            <p className="mt-1 text-sm text-[var(--kyu-muted)]">Choose the highlight color used across the interface.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {COLOR_THEMES.map((item) => {
              const selected = preferences.colorTheme === item.value;
              return (
                <button key={item.value} type="button" disabled={!ready} aria-pressed={selected} onClick={() => updatePreferences({ colorTheme: item.value })} className={`flex min-h-16 items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kyu-focus)] disabled:opacity-60 ${selected ? "border-[var(--kyu-purple)] bg-[var(--kyu-purple-soft)]" : "border-[var(--kyu-border)] bg-[var(--color-bg-muted)] hover:border-[var(--kyu-border-strong)]"}`}>
                  <span className="size-5 shrink-0 rounded-full border border-black/10" style={{ backgroundColor: item.color }} aria-hidden="true" />
                  <span className={`min-w-0 flex-1 truncate text-xs font-semibold ${selected ? "text-[var(--kyu-purple)]" : "text-[var(--kyu-ink)]"}`}>{item.label}</span>
                  {selected && <KyuIcon name="check" className="size-3.5 shrink-0 text-[var(--kyu-purple)]" />}
                </button>
              );
            })}
          </div>
        </div>

        {fullScreenSupported && <div className="p-4 sm:p-5">
          <Switch checked={preferences.forceFullScreen} onChange={handleForceFullScreenChange} disabled={!ready} label="Full-screen mode" description="Use the full browser window for a more immersive experience." className="w-full flex-row-reverse justify-between" />
        </div>}

        <div className="p-4 sm:p-5">
          <Switch checked={preferences.reducedMotion} onChange={(event) => updatePreferences({ reducedMotion: event.target.checked })} disabled={!ready} label="Reduce motion" description="Limit interface animations and transitions." className="w-full flex-row-reverse justify-between" />
        </div>
      </div>

      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-t border-[var(--kyu-border)] bg-[var(--color-bg-muted)] px-4 py-3 sm:px-5">
        <span className="text-xs text-[var(--kyu-muted)]">Appearance preferences are saved on this device.</span>
        <span role="status" aria-live="polite" aria-atomic="true" className="text-xs font-medium text-[var(--kyu-muted)]">{saveStatus}</span>
      </div>
    </section>
  );
}
