import { useEffect, useState } from "react";
import { KyuIcon } from "@/components/icons";
import Selection from "@/components/ui/Selection";
import Switch from "@/components/ui/Switch";
import { applyFontFamily, DEFAULT_FONT_FAMILY, FONT_FAMILIES, normalizeFontFamily } from "@/utils/appearanceFonts";

const STORAGE_KEY = "kyu-r:appearance:v1";
const DEFAULT_PREFERENCES = { theme: "system", colorTheme: "default", fontMode: "adaptive", fontFamily: DEFAULT_FONT_FAMILY, reducedMotion: false, forceFullScreen: false };
const COLOR_THEMES = [
  { value: "default", label: "Rose", color: "#9d1b81" },
  { value: "violet", label: "Violet", color: "#6750a4" },
  { value: "blue", label: "Ocean", color: "#3565b8" },
  { value: "teal", label: "Teal", color: "#006a60" },
  { value: "green", label: "Forest", color: "#496b2d" },
  { value: "orange", label: "Amber", color: "#925000" },
];

function readPreferences() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "null");
    return {
      theme: ["system", "light", "dark"].includes(stored?.theme) ? stored.theme : "system",
      colorTheme: COLOR_THEMES.some((item) => item.value === stored?.colorTheme) ? stored.colorTheme : "default",
      fontMode: stored?.fontMode === "global" ? "global" : "adaptive",
      fontFamily: normalizeFontFamily(stored?.fontFamily),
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
  applyFontFamily(preferences.fontFamily, preferences.fontMode);
}

export default function AppearanceSettings() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);
  const [fullScreenSupported, setFullScreenSupported] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const selectedFont = FONT_FAMILIES.find((font) => font.value === preferences.fontFamily) || FONT_FAMILIES[0];

  useEffect(() => {
    const fullScreenAvailable = Boolean(
      document.fullscreenEnabled &&
      typeof document.documentElement.requestFullscreen === "function"
    );
    setFullScreenSupported(fullScreenAvailable);

    const initial = readPreferences();
    if (!fullScreenAvailable && initial.forceFullScreen) {
      initial.forceFullScreen = false;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      } catch {}
    }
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

  function handleForceFullScreenChange(event) {
    const enabled = event.target.checked;
    updatePreferences({ forceFullScreen: enabled });

    if (enabled) {
      const request = document.documentElement.requestFullscreen;
      if (typeof request === "function") {
        request.call(document.documentElement).catch(() => {
          // The global re-entry prompt remains available when the browser blocks this request.
        });
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function updatePreferences(patch) {
    const next = { ...preferences, ...patch };
    setPreferences(next);
    applyPreferences(next);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaveStatus("Saved on this device.");
    } catch {
      setSaveStatus("Preference applied for this session, but couldn't be saved on this device.");
    }
  }

  return (
    <section className="kyu-settings-appearance overflow-hidden rounded-[var(--md-sys-shape-corner-extra-large)] border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] shadow-[var(--md-sys-elevation-level1)]">
      <div className="kyu-settings-appearance-heading border-b border-[var(--md-sys-color-outline-variant)] p-4 sm:p-5">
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

      <div className="kyu-settings-appearance-options divide-y divide-[var(--md-sys-color-outline-variant)]">
        <div className="kyu-settings-theme-row flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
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

        <div className="kyu-settings-accent-row space-y-3 p-4 sm:p-5">
          <div>
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Accent color</p>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Choose the color used for buttons, highlights, and selected controls.</p>
          </div>
          <div className="kyu-settings-accent-grid grid grid-cols-3 gap-2 sm:grid-cols-6">
            {COLOR_THEMES.map((item) => {
              const selected = preferences.colorTheme === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={!ready}
                  aria-pressed={selected}
                  onClick={() => updatePreferences({ colorTheme: item.value })}
                  className={`kyu-settings-accent-option flex min-h-[5rem] flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-medium transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--md-sys-color-primary)] disabled:cursor-not-allowed disabled:opacity-60 ${selected ? "border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] ring-1 ring-[var(--md-sys-color-primary)]" : "border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] text-[var(--md-sys-color-on-surface)] hover:bg-[var(--md-sys-color-surface-container-high)]"}`}
                >
                  <span className="kyu-settings-accent-swatch size-6 rounded-full border border-black/10 shadow-sm" style={{ backgroundColor: item.color }} aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>


        <div className="kyu-settings-font-row space-y-3 p-4 sm:p-5">
          <div>
            <p className="text-sm font-semibold text-[var(--md-sys-color-on-surface)]">Typography</p>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">Choose how typography is applied across Kyu-R. Your choice is saved on this device.</p>
          </div>
          <div className="space-y-2">
            <label htmlFor="kyur-font-mode" className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">Font behavior</label>
            <Selection
              id="kyur-font-mode"
              value={preferences.fontMode}
              disabled={!ready}
              onChange={(fontMode) => updatePreferences({ fontMode })}
              searchable={false}
              clearable={false}
              className="w-full"
              options={[
                { value: "adaptive", label: "Adaptive" },
                { value: "global", label: "Global" },
              ]}
            />
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {preferences.fontMode === "adaptive"
                ? "Typography follows the content: the brand font for the interface and a reading serif for long-form text."
                : "Your selected font is used throughout the entire application."}
            </p>
          </div>
          <div className={preferences.fontMode === "adaptive" ? "space-y-2 opacity-60" : "space-y-2"}>
            <label htmlFor="kyur-font-family" className="text-sm font-medium text-[var(--md-sys-color-on-surface)]">Global font</label>
            <Selection
              id="kyur-font-family"
              value={preferences.fontFamily}
              disabled={!ready || preferences.fontMode !== "global"}
              onChange={(fontFamily) => updatePreferences({ fontFamily })}
            searchable={false}
            clearable={false}
            className="w-full"
            options={FONT_FAMILIES.map((font) => ({
              value: font.value,
              label: font.value === "brand" ? `${font.label} · Brand default` : font.label,
            }))}
          />
          <div className="rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">Global font preview · {selectedFont.label}</p>
            <p className="mt-2 text-lg font-semibold text-[var(--md-sys-color-on-surface)]" style={{ fontFamily: selectedFont.cssFamily }}>The quick brown fox jumps over the lazy dog.</p>
            <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]" style={{ fontFamily: selectedFont.cssFamily }}>A comfortable typeface makes longer study sessions and reading easier.</p>
            <p className="mt-2 text-xs text-[var(--md-sys-color-on-surface-variant)]">{selectedFont.description}</p>
          </div>
          </div>
        </div>

        {fullScreenSupported && <div className="kyu-settings-fullscreen-row border-b border-[var(--md-sys-color-outline-variant)] p-4 sm:p-5">
          <Switch
            checked={preferences.forceFullScreen}
            onChange={handleForceFullScreenChange}
            disabled={!ready}
            label="Force full screen"
            description="Enter browser full-screen mode. After a refresh or leaving full screen, Kyu-R attempts to restore it on your next tap, click, or key press, as browsers require a user action."
            className="w-full flex-row-reverse justify-between"
          />
        </div>}

        <div className="kyu-settings-motion-row p-4 sm:p-5">
          <Switch
            checked={preferences.reducedMotion}
            onChange={(event) => updatePreferences({ reducedMotion: event.target.checked })}
            disabled={!ready}
            label="Reduce motion"
            description="Limit interface animations and transitions."
            className="w-full flex-row-reverse justify-between"
          />
        </div>
      </div>
      <div className="space-y-1 px-4 pb-4 sm:px-5">
        <p className="kyu-settings-appearance-note text-xs text-[var(--md-sys-color-on-surface-variant)]">These preferences stay in this browser and do not change your account on other devices.</p>
        <p role="status" aria-live="polite" aria-atomic="true" className="min-h-4 text-xs text-[var(--md-sys-color-on-surface-variant)]">{saveStatus}</p>
      </div>
    </section>
  );
}

function AppearanceIcon() {
  return <KyuIcon name="appearance" className="h-5 w-5" />;
}
